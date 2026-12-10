import { render, screen, within } from "@testing-library/react";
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
    await user.click(within(dialog).getByRole("button", { name: "계속 편집" }));
    expect(back()).toHaveFocus();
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
    await user.type(email, "mangwon.kr");
    await user.click(screen.getByRole("button", { name: "저장" }));
    await user.click(back());
    expect(current()).toHaveTextContent("이메일로 받는 곳: minji@mangwon.kr");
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
