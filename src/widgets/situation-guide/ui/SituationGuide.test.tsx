import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";

async function renderGuide(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("user flow guide page", () => {
  it("lists its sections and the next flows like a pattern page", async () => {
    await renderGuide("/guides/send-money");
    const sections = within(screen.getByRole("navigation", { name: "이 페이지의 섹션" }));
    expect(sections.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "미리보기",
      "이 조건에서의 선택",
      "방식별 장단점",
      "관련 패턴",
    ]);
    for (const link of sections.getAllByRole("link")) {
      const id = link.getAttribute("href")!.split("#")[1]!;
      expect(document.getElementById(id)).not.toBeNull();
    }
    // Its headings link to themselves, as pattern page headings do.
    expect(
      within(screen.getByRole("heading", { name: "이 조건에서의 선택" })).getByRole("link"),
    ).toHaveAttribute("href", "/guides/send-money#recommendation");
    expect(
      within(screen.getByRole("heading", { name: "방식별 장단점" })).getByRole("link"),
    ).toHaveAttribute("href", "/guides/send-money#tradeoffs");
    // The rail on wide screens and the line at the end on narrow ones.
    const others = screen.getAllByRole("navigation", { name: "다른 사용 흐름" });
    expect(others).toHaveLength(2);
    expect(
      within(others[0]!)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["중고 물건 팔기", "알림 설정 바꾸기", "가계부 앱 처음 쓰기"]);
  });

  it("leaves the current flow out of the other flows at an address with a trailing slash", async () => {
    await renderGuide("/guides/send-money/");
    const others = screen.getAllByRole("navigation", { name: "다른 사용 흐름" })[0]!;
    expect(
      within(others)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["중고 물건 팔기", "알림 설정 바꾸기", "가계부 앱 처음 쓰기"]);
  });

  it("copies the page as Markdown with the conditions set at that moment", async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>(() => Promise.resolve());
    const user = await renderGuide("/guides/send-money");
    // After userEvent.setup, which puts its own clipboard in place.
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await user.click(screen.getByRole("button", { name: "월세" }));
    await user.click(screen.getByRole("button", { name: "페이지 복사" }));
    expect(await screen.findByText("복사됨")).toBeInTheDocument();
    const copied = writeText.mock.calls[0]?.[0] ?? "";
    expect(copied).toContain("# 보낼 금액을 어떻게 넣게 할까?");
    expect(copied).toContain("흐름: 받는 사람 고르기 → 금액 넣기 → 금액 확인 → 보내기");
    expect(copied).toMatch(/## 송금 조건\n\n- .*월세/);
    expect(copied).toContain("## 이 조건에서의 선택");
    expect(copied).toContain("## 방식별 장단점");
    expect(copied).toMatch(/## 관련 패턴\n\n- \[.+\]\(http:\/\/localhost(:\d+)?\/patterns\//);
  });
});
