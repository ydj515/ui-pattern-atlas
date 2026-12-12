import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/send-money"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const amount = () => screen.getByRole("status", { name: "보낼 금액" });
const keypad = () => within(screen.getByRole("group", { name: "숫자 키패드" }));
const sheet = (name: string) => within(screen.getByRole("dialog", { name }));

/** Presses six PIN digits; the keypad is mixed, so it presses them by name. */
async function enterPin(user: ReturnType<typeof userEvent.setup>) {
  const pad = within(screen.getByRole("group", { name: "비밀번호 숫자" }));
  for (const digit of ["1", "9", "8", "4", "0", "7"]) {
    await user.click(pad.getByRole("button", { name: digit }));
  }
}

describe("transfer guide", () => {
  it("sends the dues with one pick", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "보낼 금액을 어떻게 넣게 할까?",
    );
    expect(choice().getByText("금액 고르기", { selector: "p" })).toBeVisible();
    expect(screen.getByText("이번 달 러닝 모임 회비 3만 원 보내 줘!")).toBeVisible();
    expect(screen.getByRole("button", { name: "금액을 넣어 주세요" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "30,000원" }));
    expect(amount()).toHaveTextContent("30,000원");
    expect(amount()).toHaveAccessibleDescription("3만 원");
    expect(screen.getByText("누른 횟수 1번")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "30,000원 보내기" }));
    const check = sheet("지호님에게 30,000원을 보낼까요?");
    expect(check.getByRole("heading")).toHaveFocus();
    expect(check.getByText("한강은행 110-482-390117")).toBeVisible();
    expect(check.queryByText(/요청한 금액과 달라요/)).not.toBeInTheDocument();
    await user.click(check.getByRole("button", { name: "보내기" }));
    await enterPin(user);
    expect(screen.getByRole("heading", { name: "보냈어요" })).toHaveFocus();
    expect(screen.getByText("지호에게 30,000원을 보냈어요.")).toBeVisible();
    expect(screen.getByText("1,254,000원")).toBeVisible();
    const chat = within(screen.getByRole("region", { name: "지호와의 대화" }));
    expect(chat.getByText("지호님에게 보냈어요")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "확인" }));
    expect(screen.getByText("한강은행 통장 잔액 1,254,000원")).toBeVisible();
    expect(amount()).toHaveTextContent("얼마를 보낼까요?");
    // The focus lands on the first amount to pick, not on the page.
    await waitFor(() => expect(screen.getByRole("button", { name: "10,000원" })).toHaveFocus());

    // The same amount again is asked about before it goes.
    await user.click(screen.getByRole("button", { name: "30,000원" }));
    await user.click(screen.getByRole("button", { name: "30,000원 보내기" }));
    expect(
      sheet("지호님에게 30,000원을 보낼까요?").getByText(
        "방금 같은 금액 30,000원을 보냈어요. 한 번 더 보내는 게 맞나요?",
      ),
    ).toBeVisible();
    // Tab goes round the sheet and never reaches the method tabs behind it.
    for (let press = 0; press < 6; press += 1) {
      await user.tab({ shift: true });
      expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
    }
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "30,000원 보내기" })).toHaveFocus(),
    );
  });

  it("shows the person a note of up to ten characters", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "30,000원" }));
    await user.click(screen.getByRole("button", { name: "30,000원 보내기" }));
    const check = sheet("지호님에게 30,000원을 보낼까요?");
    const memo = check.getByRole("textbox", { name: /받는 분에게 표시/ });
    expect(memo).toHaveValue("김민지");
    await user.clear(memo);
    await user.type(memo, "회비 김민지 12월분");
    expect(memo).toHaveValue("회비 김민지 12월");
    await user.click(check.getByRole("button", { name: "보내기" }));
    await enterPin(user);
    expect(screen.getByText("회비 김민지 12월")).toBeVisible();
  });

  it("types the dinner share on the keypad and reads it back", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "저녁값" }));
    expect(choice().getByText("키패드", { selector: "p" })).toBeVisible();
    await user.click(method("키패드"));
    for (const key of ["2", "3", "5", "00", "0"]) {
      await user.click(keypad().getByRole("button", { name: key }));
    }
    expect(amount()).toHaveTextContent("235,000원");
    expect(amount()).toHaveAccessibleDescription("23만 5,000원");
    await user.click(keypad().getByRole("button", { name: "지우기" }));
    expect(amount()).toHaveTextContent("23,500원");
    await user.click(screen.getByRole("button", { name: "23,500원 보내기" }));
    await user.click(
      sheet("지호님에게 23,500원을 보낼까요?").getByRole("button", { name: "보내기" }),
    );
    await enterPin(user);
    expect(screen.getByText("지호에게 23,500원을 보냈어요.")).toBeVisible();
  });

  it("asks for the PIN, deletes a digit and cancels from it", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "30,000원" }));
    await user.click(screen.getByRole("button", { name: "30,000원 보내기" }));
    await user.click(
      sheet("지호님에게 30,000원을 보낼까요?").getByRole("button", { name: "보내기" }),
    );
    const pin = sheet("간편 비밀번호");
    expect(pin.getByRole("heading")).toHaveFocus();
    await user.click(pin.getByRole("button", { name: "3" }));
    await user.click(pin.getByRole("button", { name: "5" }));
    expect(pin.getByRole("img", { name: "6자리 중 2자리 입력" })).toBeVisible();
    await user.click(pin.getByRole("button", { name: "한 자리 지우기" }));
    expect(pin.getByRole("img", { name: "6자리 중 1자리 입력" })).toBeVisible();
    await user.click(pin.getByRole("button", { name: "취소" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("한강은행 통장 잔액 1,284,000원")).toBeVisible();
  });

  it("stops at the daily limit", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "월세" }));
    await user.click(method("더하기 버튼"));
    await user.click(screen.getByRole("button", { name: "+50만" }));
    await user.click(screen.getByRole("button", { name: "+5만" }));
    await user.click(screen.getByRole("button", { name: "550,000원 보내기" }));
    expect(
      sheet("지호님에게 550,000원을 보낼까요?").getByText("보낸 뒤 남는 오늘 한도").nextSibling,
    ).toHaveTextContent("450,000원");
    await user.click(
      sheet("지호님에게 550,000원을 보낼까요?").getByRole("button", { name: "보내기" }),
    );
    await enterPin(user);
    await user.click(screen.getByRole("button", { name: "확인" }));
    await user.click(screen.getByRole("button", { name: "+50만" }));
    expect(screen.getByText("오늘 보낼 수 있는 금액은 450,000원이에요.")).toBeVisible();
    expect(screen.getByRole("button", { name: "500,000원 보내기" })).toBeDisabled();
  });

  it("builds the rent with two adds", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "월세" }));
    expect(choice().getByText("더하기 버튼", { selector: "p" })).toBeVisible();
    await user.click(method("더하기 버튼"));
    await user.click(screen.getByRole("button", { name: "+50만" }));
    await user.click(screen.getByRole("button", { name: "+5만" }));
    expect(amount()).toHaveTextContent("550,000원");
    expect(screen.getByText("누른 횟수 2번")).toBeVisible();
  });

  it("says when the amount is not what was asked for or more than the balance", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "50,000원" }));
    await user.click(screen.getByRole("button", { name: "50,000원 보내기" }));
    expect(
      sheet("지호님에게 50,000원을 보낼까요?").getByText(
        "요청한 금액과 달라요. 요청 금액은 30,000원이에요.",
      ),
    ).toBeVisible();
    await user.click(screen.getByRole("button", { name: "취소" }));
    await user.click(method("더하기 버튼"));
    for (let tap = 0; tap < 3; tap += 1) {
      await user.click(screen.getByRole("button", { name: "+50만" }));
    }
    expect(amount()).toHaveAccessibleDescription("잔액이 부족해요.");
    expect(screen.getByRole("button", { name: "1,500,000원 보내기" })).toBeDisabled();
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/send-money"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should people enter the amount to send?",
    );
    expect(screen.getByRole("button", { name: "₩30,000" })).toHaveTextContent("30K");
  });
});
