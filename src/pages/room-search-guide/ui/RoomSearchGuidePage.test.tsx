import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/studio-search"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const filters = () => within(screen.getByRole("region", { name: "필터" }));
const results = () => screen.getByRole("region", { name: "매물 목록" });
const count = () => within(results()).getByText(/^매물 \d+개$|^매물을 불러오는 중$/);

/** The filters the guide asks for: rent, walk, then pets. */
async function chooseAll(user: ReturnType<typeof userEvent.setup>) {
  await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
  await user.click(filters().getByRole("button", { name: "10분 이내" }));
  await user.click(filters().getByRole("button", { name: "반려동물" }));
}

describe("room search guide", () => {
  it("narrows the list with every tap", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "고른 필터를 언제 결과에 반영할까?",
    );
    expect(choice().getByText("누르는 즉시", { selector: "p" })).toBeVisible();
    expect(count()).toHaveTextContent("매물 42개");
    await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
    expect(count()).toHaveTextContent("매물 18개");
    await user.click(filters().getByRole("button", { name: "10분 이내" }));
    await user.click(filters().getByRole("button", { name: "반려동물" }));
    expect(count()).toHaveTextContent("매물 5개");
    expect(within(results()).getAllByRole("listitem")).toHaveLength(5);
  });

  it("keeps the list until filters are applied", async () => {
    const user = await renderGuide();
    await user.click(method("적용 버튼"));
    const apply = filters().getByRole("button", { name: "적용" });
    expect(apply).toBeDisabled();
    await chooseAll(user);
    expect(count()).toHaveTextContent("매물 42개");
    await user.click(apply);
    expect(count()).toHaveTextContent("매물 5개");
    expect(apply).toBeDisabled();
  });

  it("reloads the list on every tap when the search is slow", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("느린 검색"));
    expect(choice().getByText("적용 버튼", { selector: "p" })).toBeVisible();
    await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
    expect(count()).toHaveTextContent("매물을 불러오는 중");
    expect(results()).toHaveAttribute("aria-busy", "true");
    expect(await within(results()).findByText("매물 18개", {}, { timeout: 2000 })).toBeVisible();
  });

  it("shows on the button when the filters leave nothing", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("느린 검색"));
    await user.click(screen.getByLabelText("매물이 적은 동네"));
    expect(choice().getByText("결과 수 미리보기", { selector: "p" })).toBeVisible();
    await user.click(method("결과 수 미리보기"));
    expect(filters().getByRole("button", { name: "매물 9개 보기" })).toBeEnabled();
    await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
    await user.click(filters().getByRole("button", { name: "10분 이내" }));
    expect(filters().getByRole("button", { name: "매물 1개 보기" })).toBeEnabled();
    await user.click(filters().getByRole("button", { name: "반려동물" }));
    expect(filters().getByRole("button", { name: "맞는 매물 없음" })).toBeDisabled();
    await user.click(filters().getByRole("button", { name: "반려동물" }));
    await user.click(filters().getByRole("button", { name: "매물 1개 보기" }));
    expect(await within(results()).findByText("매물 1개", {}, { timeout: 2000 })).toBeVisible();
  });

  it("ends at zero in the quiet neighborhood and says what to loosen", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("매물이 적은 동네"));
    expect(choice().getByText("누르는 즉시", { selector: "p" })).toBeVisible();
    await chooseAll(user);
    expect(within(results()).getByText("조건에 맞는 매물이 없어요.")).toBeVisible();
    await user.click(filters().getByRole("button", { name: "초기화" }));
    expect(count()).toHaveTextContent("매물 9개");
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/studio-search"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "When should chosen filters update the results?",
    );
    expect(screen.getByText("42 listings")).toBeVisible();
  });
});
