import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/office-snacks"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const latte = (role: "combobox" | "textbox") =>
  screen.getByRole(role, { name: "캔커피 라테 240ml 수량" });
const total = () => screen.getByText("결제 예정 금액").nextElementSibling!;

describe("office snacks guide", () => {
  it("adds a canned latte with one press of +", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "장바구니 수량을 어떻게 바꾸게 할까?",
    );
    expect(choice().getByText("스테퍼", { selector: "p" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "캔커피 라테 240ml 수량 늘리기" }));
    expect(screen.getByRole("spinbutton", { name: "캔커피 라테 240ml 수량" })).toHaveValue("2");
    // Two lattes and a pouch of nuts, under the free delivery line, so delivery is added.
    expect(total()).toHaveTextContent("6,000원");
    expect(screen.getByText("27,000원 더 담으면 무료 배송")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "주문하기" }));
    expect(await screen.findByText("6,000원 결제를 시작해요.")).toBeVisible();
  });

  it("rounds the lattes up to a pack and cuts them to the sale limit", async () => {
    const user = await renderGuide();
    await user.click(method("수량 목록"));
    await user.click(screen.getByLabelText("10개 묶음 판매"));
    expect(await screen.findByText("10개 묶음이라 10개로 바꿨어요.")).toBeVisible();
    expect(latte("combobox")).toHaveValue("10");
    await user.selectOptions(latte("combobox"), "40개");
    await user.click(screen.getByLabelText("특가 30개 한정"));
    expect(await screen.findByText("특가가 30개 남아 30개로 줄였어요.")).toBeVisible();
    expect(
      within(latte("combobox"))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["10개", "20개", "30개"]);
    expect(latte("combobox")).toHaveValue("30");
  });

  it("says a typed quantity is over the sale limit or off the pack only once it is in", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("특가 30개 한정"));
    await user.click(screen.getByLabelText("10개 묶음 판매"));
    await user.click(method("직접 입력"));
    await user.clear(latte("textbox"));
    await user.type(latte("textbox"), "40");
    expect(screen.getByText("특가는 30개까지 담을 수 있어요.")).toBeVisible();
    await user.clear(latte("textbox"));
    await user.type(latte("textbox"), "25");
    expect(screen.getByText("10개 단위로 담을 수 있어요.")).toBeVisible();
    expect(total()).toHaveTextContent("0원");
    await user.click(screen.getByRole("button", { name: "주문하기" }));
    expect(await screen.findAllByText("10개 단위로 담을 수 있어요.")).toHaveLength(2);
  });

  it("gives way to a field after 10+ in the list", async () => {
    const user = await renderGuide();
    await user.click(method("수량 목록"));
    const nuts = screen.getByRole("combobox", { name: "하루 견과 20g 수량" });
    await user.selectOptions(nuts, "10개 이상");
    const field = screen.getByRole("textbox", { name: "하루 견과 20g 수량" });
    expect(field).toHaveFocus();
    expect(field).toHaveValue("10");
    await user.clear(field);
    await user.type(field, "40");
    expect(screen.getByText("48,000원")).toBeVisible();
  });

  it("recommends typing for team snacks and the list for packs", async () => {
    const user = await renderGuide();
    const summary = screen.getByRole("list", { name: "조건 요약" });
    await user.click(screen.getByRole("button", { name: "팀 간식" }));
    expect(choice().getByText("직접 입력", { selector: "p" })).toBeVisible();
    await user.click(screen.getByLabelText("10개 묶음 판매"));
    expect(choice().getByText("수량 목록", { selector: "p" })).toBeVisible();
    expect(
      within(summary)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "원하는 캔커피 40개",
      "캔커피 개당 900원 · 3만 원 이상 무료 배송",
      "캔커피는 10개 묶음으로만 판매",
      "재고 넉넉함",
    ]);
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/office-snacks"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should shoppers change a quantity in the cart?",
    );
    expect(
      screen.getByRole("button", { name: "Canned latte 240 ml Quantity increase" }),
    ).toBeVisible();
  });
});
