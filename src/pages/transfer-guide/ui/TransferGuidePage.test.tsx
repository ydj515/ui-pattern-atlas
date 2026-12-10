import { render, screen, within } from "@testing-library/react";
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
    expect(await screen.findByText("지호에게 30,000원을 보냈어요.")).toBeVisible();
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
    expect(await screen.findByText("지호에게 23,500원을 보냈어요.")).toBeVisible();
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
      await screen.findByText("요청한 금액과 달라요. 요청 금액은 30,000원이에요."),
    ).toBeVisible();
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
