import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/number-input"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const pen = (role: "combobox" | "textbox") =>
  screen.getByRole(role, { name: "젤 볼펜 0.5mm 수량" });
const total = () => screen.getByText("결제 예정 금액").nextElementSibling!;

describe("number input guide", () => {
  it("adds a pen with one press of +", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "장바구니 수량을 어떻게 바꾸게 할까?",
    );
    expect(choice().getByText("스테퍼", { selector: "p" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "젤 볼펜 0.5mm 수량 늘리기" }));
    expect(screen.getByRole("spinbutton", { name: "젤 볼펜 0.5mm 수량" })).toHaveValue("2");
    // Two pens and a notebook, under the free delivery line.
    expect(total()).toHaveTextContent("8,900원");
    expect(screen.getByText("24,100원 더 담으면 무료 배송")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "주문하기" }));
    expect(await screen.findByText("8,900원 결제를 시작해요.")).toBeVisible();
  });

  it("rounds the pens up to a pack and cuts them to the stock", async () => {
    const user = await renderGuide();
    await user.click(method("수량 목록"));
    await user.click(screen.getByLabelText("10개 묶음 판매"));
    expect(await screen.findByText("10개 묶음이라 10개로 바꿨어요.")).toBeVisible();
    expect(pen("combobox")).toHaveValue("10");
    await user.selectOptions(pen("combobox"), "50개");
    await user.click(screen.getByLabelText("재고 30개"));
    expect(await screen.findByText("재고가 30개라 30개로 줄였어요.")).toBeVisible();
    expect(
      within(pen("combobox"))
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["10개", "20개", "30개"]);
    expect(pen("combobox")).toHaveValue("30");
  });

  it("says a typed quantity is over the stock or off the pack only once it is in", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("재고 30개"));
    await user.click(screen.getByLabelText("10개 묶음 판매"));
    await user.click(method("직접 입력"));
    await user.clear(pen("textbox"));
    await user.type(pen("textbox"), "50");
    expect(screen.getByText("재고가 30개라 30개까지 담을 수 있어요.")).toBeVisible();
    await user.clear(pen("textbox"));
    await user.type(pen("textbox"), "25");
    expect(screen.getByText("10개 단위로 담을 수 있어요.")).toBeVisible();
    expect(total()).toHaveTextContent("0원");
    await user.click(screen.getByRole("button", { name: "주문하기" }));
    expect(await screen.findAllByText("10개 단위로 담을 수 있어요.")).toHaveLength(2);
  });

  it("gives way to a field after 10+ in the list", async () => {
    const user = await renderGuide();
    await user.click(method("수량 목록"));
    const notebook = screen.getByRole("combobox", { name: "스프링 노트 A5 수량" });
    await user.selectOptions(notebook, "10개 이상");
    const field = screen.getByRole("textbox", { name: "스프링 노트 A5 수량" });
    expect(field).toHaveFocus();
    expect(field).toHaveValue("10");
    await user.clear(field);
    await user.type(field, "50");
    expect(screen.getByText("175,000원")).toBeVisible();
  });

  it("recommends typing for a group order and the list for packs", async () => {
    const user = await renderGuide();
    const summary = screen.getByRole("list", { name: "조건 요약" });
    await user.click(screen.getByRole("button", { name: "단체 주문" }));
    expect(choice().getByText("직접 입력", { selector: "p" })).toBeVisible();
    await user.click(screen.getByLabelText("10개 묶음 판매"));
    expect(choice().getByText("수량 목록", { selector: "p" })).toBeVisible();
    expect(
      within(summary)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "원하는 볼펜 수량 50개",
      "볼펜 개당 1,200원 · 3만 원 이상 무료 배송",
      "볼펜은 10개 묶음으로만 판매",
      "재고 넉넉함",
    ]);
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/number-input"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should shoppers change a quantity in the cart?",
    );
    expect(screen.getByRole("button", { name: "Gel pen 0.5 mm Quantity increase" })).toBeVisible();
  });
});
