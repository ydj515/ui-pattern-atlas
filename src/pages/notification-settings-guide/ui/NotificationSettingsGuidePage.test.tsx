import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/library-notifications"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const toggle = (name: string) => screen.getByRole("switch", { name });
const back = () => screen.getByRole("button", { name: "뒤로" });
const current = () => screen.getByRole("region", { name: "지금 받는 알림" });

/** Turns off due-date reminders and turns on new arrivals, as the guide asks. */
async function changeTwo(user: ReturnType<typeof userEvent.setup>) {
  await user.click(toggle("반납일 알림"));
  await user.click(toggle("새로 들어온 책"));
}

describe("notification settings guide", () => {
  it("saves each switch the moment it is pressed", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "바꾼 설정을 언제 저장할까?",
    );
    expect(choice().getByText("바꾸는 즉시", { selector: "p" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "저장" })).not.toBeInTheDocument();
    await changeTwo(user);
    await user.click(back());
    expect(current()).toHaveTextContent("예약한 책 도착새로 들어온 책");
    // The loans no longer warn before they are due; the reserved book still says when it comes.
    const loans = within(screen.getByRole("region", { name: "빌린 책" }));
    expect(loans.getAllByText("알림 꺼짐")).toHaveLength(2);
    const reserved = within(screen.getByRole("region", { name: "예약한 책" }));
    expect(reserved.getByText("도착 알림")).toBeVisible();
    expect(screen.getByRole("button", { name: /알림 설정/ })).toHaveTextContent("2개 켜짐");
  });

  it("loses changes left without pressing Save", async () => {
    const user = await renderGuide();
    await user.click(method("저장 버튼"));
    await changeTwo(user);
    await user.click(back());
    expect(current()).toHaveTextContent("반납일 알림예약한 책 도착");
    await user.click(screen.getByRole("button", { name: /알림 설정/ }));
    expect(toggle("새로 들어온 책")).not.toBeChecked();
    await changeTwo(user);
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(await screen.findByText("저장했어요.")).toBeVisible();
    expect(screen.getByRole("button", { name: "저장" })).toBeDisabled();
  });

  it("asks before leaving with unsaved changes", async () => {
    const user = await renderGuide();
    await user.click(method("나갈 때 확인"));
    await user.click(back());
    expect(current()).toBeVisible();
    await user.click(screen.getByRole("button", { name: /알림 설정/ }));
    await changeTwo(user);
    await user.click(back());
    const dialog = screen.getByRole("alertdialog", { name: "바꾼 내용을 저장할까요?" });
    // Tab goes round the dialog; the settings behind it are out of reach.
    expect(within(dialog).getByRole("button", { name: "저장" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(within(dialog).getByRole("button", { name: "계속 편집" })).toHaveFocus();
    await user.tab();
    expect(within(dialog).getByRole("button", { name: "저장" })).toHaveFocus();
    expect(back().closest("[inert]")).not.toBeNull();
    await user.click(within(dialog).getByRole("button", { name: "계속 편집" }));
    await waitFor(() => expect(back()).toHaveFocus());
    await user.click(back());
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "저장" }));
    expect(current()).toHaveTextContent("예약한 책 도착새로 들어온 책");
  });

  it("switches a toggle back when its save fails on a bad network", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    expect(choice().getByText("저장 버튼", { selector: "p" })).toBeVisible();
    await user.click(toggle("반납일 알림"));
    expect(toggle("반납일 알림")).not.toBeChecked();
    expect(toggle("반납일 알림")).toBeDisabled();
    expect(
      await screen.findByText(
        "반납일 알림 저장에 실패해 원래대로 돌렸어요.",
        {},
        { timeout: 2000 },
      ),
    ).toBeVisible();
    expect(toggle("반납일 알림")).toBeChecked();
  });

  it("keeps the newer reminder when an older instant save fails", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    const lead = () => screen.getByRole("combobox", { name: "반납 며칠 전에 알릴까요" });
    await user.selectOptions(lead(), "1일 전");
    await user.selectOptions(lead(), "7일 전");
    expect(
      await screen.findByText(
        "저장하지 못했어요. 네트워크를 확인해 주세요.",
        {},
        { timeout: 2000 },
      ),
    ).toBeVisible();
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(lead()).toHaveDisplayValue("7일 전");
    await user.click(back());
    expect(
      within(screen.getByRole("region", { name: "빌린 책" })).getAllByText("7일 전 알림"),
    ).toHaveLength(2);
  });

  it("keeps switches saved one by one when the settings are left and opened again", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    await user.click(method("바꾸는 즉시"));
    await changeTwo(user);
    await user.click(back());
    await user.click(screen.getByRole("button", { name: /알림 설정/ }));
    expect(
      await screen.findByText(
        "반납일 알림 저장에 실패해 원래대로 돌렸어요.",
        {},
        { timeout: 2000 },
      ),
    ).toBeVisible();
    await waitFor(() => expect(toggle("새로 들어온 책")).toBeEnabled());
    expect(toggle("새로 들어온 책")).toBeChecked();
    expect(toggle("반납일 알림")).toBeChecked();
  });

  it("drops a save still on its way when the changes are not saved on leaving", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    await user.click(method("나갈 때 확인"));
    await changeTwo(user);
    await user.click(screen.getByRole("button", { name: "저장" }));
    await user.click(await screen.findByRole("button", { name: "다시 시도" }, { timeout: 2000 }));
    await user.click(back());
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", { name: "저장 안 함" }),
    );
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(screen.queryByText("저장했어요.")).not.toBeInTheDocument();
    expect(current()).toHaveTextContent("반납일 알림예약한 책 도착");
  });

  it("finishes a save already asked for when the settings are left", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    await user.click(method("저장 버튼"));
    await changeTwo(user);
    await user.click(screen.getByRole("button", { name: "저장" }));
    const retry = await screen.findByRole("button", { name: "다시 시도" }, { timeout: 2000 });
    // The Save button was off while saving, so the retry takes the focus.
    await waitFor(() => expect(retry).toHaveFocus());
    await user.click(retry);
    await user.click(back());
    expect(await screen.findByText("저장했어요.", {}, { timeout: 2000 })).toBeVisible();
    expect(current()).toHaveTextContent("예약한 책 도착새로 들어온 책");
  });

  it("keeps a save that failed after the settings were left, with its retry", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    await user.click(method("저장 버튼"));
    await changeTwo(user);
    await user.click(screen.getByRole("button", { name: "저장" }));
    await user.click(back());
    expect(
      await screen.findByText(
        "저장하지 못했어요. 네트워크를 확인해 주세요.",
        {},
        { timeout: 2000 },
      ),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: /알림 설정/ }));
    expect(toggle("반납일 알림")).not.toBeChecked();
    expect(toggle("새로 들어온 책")).toBeChecked();
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(await screen.findByText("저장했어요.", {}, { timeout: 2000 })).toBeVisible();
    await user.click(back());
    expect(current()).toHaveTextContent("예약한 책 도착새로 들어온 책");
  });

  it("opens again on an email still being saved one by one", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    await user.click(screen.getByLabelText("이메일 주소 칸 포함"));
    await user.click(method("바꾸는 즉시"));
    // The first save on this network fails; a switch takes it.
    await user.click(toggle("새로 들어온 책"));
    const email = () => screen.getByRole("textbox", { name: "알림 받을 이메일" });
    await user.clear(email());
    await user.type(email(), "minji@mangwon.kr");
    await user.tab();
    await user.click(back());
    await user.click(screen.getByRole("button", { name: /알림 설정/ }));
    expect(email()).toHaveValue("minji@mangwon.kr");
    await user.click(back());
    await waitFor(() => expect(current()).toHaveTextContent("이메일로 받는 곳: minji@mangwon.kr"), {
      timeout: 2000,
    });
  });

  it("offers to try a failed save again", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("불안정한 네트워크"));
    await user.click(method("저장 버튼"));
    await changeTwo(user);
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(screen.getByRole("button", { name: "저장 중…" })).toBeDisabled();
    await user.click(await screen.findByRole("button", { name: "다시 시도" }, { timeout: 2000 }));
    expect(await screen.findByText("저장했어요.", {}, { timeout: 2000 })).toBeVisible();
  });

  it("checks the email before saving and recommends asking on leaving", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("이메일 주소 칸 포함"));
    expect(choice().getByText("나갈 때 확인", { selector: "p" })).toBeVisible();
    await user.click(method("나갈 때 확인"));
    const email = screen.getByRole("textbox", { name: "알림 받을 이메일" });
    await user.clear(email);
    await user.type(email, "minji@");
    await user.click(back());
    await user.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "저장" }));
    expect(email).toHaveAccessibleDescription("이메일 형식이 아니에요. 예: minji@seoul.kr");
    // The question is gone and the address to fix has the focus.
    await waitFor(() => expect(email).toHaveFocus());
    await user.type(email, "mangwon.kr");
    await user.click(screen.getByRole("button", { name: "저장" }));
    await user.click(back());
    expect(current()).toHaveTextContent("이메일로 받는 곳: minji@mangwon.kr");
  });

  it("moves the due-date reminder earlier and keeps quiet hours", async () => {
    const user = await renderGuide();
    await user.selectOptions(
      screen.getByRole("combobox", { name: "반납 며칠 전에 알릴까요" }),
      "7일 전",
    );
    await user.click(toggle("방해 금지 시간"));
    await user.selectOptions(screen.getByRole("combobox", { name: "시작" }), "23:00");
    await user.selectOptions(screen.getByRole("combobox", { name: "끝" }), "23:00");
    expect(screen.getByText("시작과 끝이 같으면 하루 종일 조용해져요.")).toBeVisible();
    await user.selectOptions(screen.getByRole("combobox", { name: "끝" }), "07:00");
    await user.click(back());
    const loans = within(screen.getByRole("region", { name: "빌린 책" }));
    expect(loans.getAllByText("7일 전 알림")).toHaveLength(2);
    expect(current()).toHaveTextContent("방해 금지 23:00–07:00");
  });

  it("keeps quiet hours unsaved until Save under the button method", async () => {
    const user = await renderGuide();
    await user.click(method("저장 버튼"));
    await user.click(toggle("반납일 알림"));
    expect(
      screen.queryByRole("combobox", { name: "반납 며칠 전에 알릴까요" }),
    ).not.toBeInTheDocument();
    await user.click(toggle("반납일 알림"));
    await user.click(toggle("방해 금지 시간"));
    expect(screen.getByRole("button", { name: "저장" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "저장" }));
    await user.click(back());
    expect(current()).toHaveTextContent("방해 금지 22:00–08:00");
  });

  it("shows when the phone blocks notifications and marks quiet hours in the preview", async () => {
    const user = await renderGuide();
    expect(screen.getByText("휴대폰 알림 허용됨")).toBeVisible();
    await user.click(toggle("방해 금지 시간"));
    expect(screen.getByText("22:00–08:00에는 소리 없이 와요.")).toBeVisible();
    expect(screen.getAllByRole("img", { name: "무음" }).length).toBeGreaterThan(0);

    await user.click(screen.getByRole("button", { name: "휴대폰 설정 열기" }));
    const phone = within(screen.getByRole("dialog", { name: "망원 작은도서관" }));
    await user.click(phone.getByRole("switch", { name: "알림 허용" }));
    await user.click(phone.getByRole("button", { name: "앱으로 돌아가기" }));
    expect(await screen.findByText("휴대폰 알림이 꺼졌어요.")).toBeVisible();
    expect(screen.getByText("휴대폰 알림이 꺼져 있어요")).toBeVisible();
    expect(screen.getByText("지금은 알림이 오지 않아요.")).toBeVisible();
    await user.click(back());
    expect(current()).toHaveTextContent("휴대폰 설정에서 켜기 전에는 어떤 알림도 오지 않아요.");
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, {
      initialEntries: ["/guides/library-notifications"],
    });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "When should changed settings be saved?",
    );
    expect(screen.getByRole("switch", { name: "Due-date reminders" })).toBeChecked();
  });
});
