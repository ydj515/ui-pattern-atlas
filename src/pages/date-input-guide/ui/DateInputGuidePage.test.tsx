import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

function renderGuide(path = "/guides/hotel-booking") {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const total = () =>
  screen.getByText(
    (_, element) => element?.tagName === "P" && /^총액 /.test(element.textContent ?? ""),
  );
const day = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}`) });

describe("date input guide", () => {
  it("books this weekend with one chip", async () => {
    const user = renderGuide();
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "숙박 날짜를 어떻게 고르게 할까?",
    );
    expect(choice().getByText("날짜 칩", { selector: "p" })).toBeVisible();
    await user.click(method("날짜 칩"));
    await user.click(screen.getByRole("button", { name: /^이번 주말/, pressed: false }));
    expect(total()).toHaveTextContent("157,000원");
    await user.click(screen.getByRole("button", { name: "예약하기" }));
    expect(await screen.findByText(/예약을 시작해요/)).toBeVisible();
  });

  it("picks a stay in the calendar and blocks a check-out past a sold-out night", async () => {
    const user = renderGuide();
    await user.click(await screen.findByLabelText("만실인 날 있음"));
    await user.click(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ }));
    const calendar = screen.getByRole("dialog", { name: "숙박 날짜 달력" });
    expect(day("2026년 12월 19일 토요일")).toBeDisabled();
    expect(day("2026년 12월 19일 토요일")).toHaveTextContent("19만실");
    expect(day("2026년 12월 18일 금요일")).toHaveTextContent("1815.3만");
    await user.click(day("2026년 12월 18일 금요일"));
    expect(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ })).toHaveTextContent(
      "12.18(금) – 체크아웃 선택",
    );
    expect(within(calendar).getByText("체크아웃 날짜를 고르세요")).toBeVisible();
    expect(day("2026년 12월 20일 일요일")).toHaveAccessibleName(
      "2026년 12월 20일 일요일, 만실인 밤을 지나는 날",
    );
    expect(day("2026년 12월 20일 일요일")).toBeDisabled();
    await user.click(day("2026년 12월 19일 토요일"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(total()).toHaveTextContent("153,000원");
    expect(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ })).toHaveTextContent(
      "12.18(금) – 12.19(토), 1박",
    );
  });

  it("shows each night's price in the calendar, the month's cheapest in green", async () => {
    const user = renderGuide();
    await user.click(await screen.findByLabelText("주말·연휴 요금 차이 큼"));
    await user.click(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ }));
    expect(day("2026년 12월 11일 금요일")).toHaveAccessibleName(
      "2026년 12월 11일 금요일, 189,000원",
    );
    expect(day("2026년 12월 24일 목요일")).toHaveTextContent("2426.2만");
    expect(within(day("2026년 12월 29일 화요일")).getByText("11.3만")).toHaveClass(
      "text-canvas-success",
    );
    expect(screen.getByText("1박 요금")).toBeVisible();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(choice().getByText("달력", { selector: "p" })).toBeVisible();
  });

  it("says a typed Friday stay is too short only once both dates are in", async () => {
    const user = renderGuide();
    await user.click(await screen.findByLabelText("주말 최소 2박"));
    await user.click(method("직접 입력"));
    await user.type(screen.getByLabelText("체크인"), "20261211");
    expect(screen.queryByText("금·토요일 체크인은 2박부터예요.")).not.toBeInTheDocument();
    await user.type(screen.getByLabelText("체크아웃"), "20261212");
    expect(screen.getByText("금·토요일 체크인은 2박부터예요.")).toBeVisible();
    expect(total()).toHaveTextContent("0원");
  });

  it("keeps the stay when prices change and clears it when it can no longer be booked", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("radio", { name: "날짜 칩" }));
    await user.click(screen.getByRole("button", { name: /^이번 주말/, pressed: false }));
    await user.click(screen.getByLabelText("주말·연휴 요금 차이 큼"));
    expect(total()).toHaveTextContent("187,000원");
    await user.click(screen.getByLabelText("주말 최소 2박"));
    expect(await screen.findByText("예약할 수 없게 된 날짜를 지웠어요.")).toBeVisible();
    expect(total()).toHaveTextContent("0원");
    expect(screen.getByRole("button", { name: /^이번 주말/, pressed: false })).toHaveTextContent(
      "2박 · 376,000원",
    );
  });

  it("recommends the calendar for a trip three months out", async () => {
    const user = renderGuide();
    const summary = await screen.findByRole("list", { name: "조건 요약" });
    await user.click(screen.getByRole("button", { name: "석 달 뒤" }));
    expect(
      within(summary)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([
      "원하는 날 3월 13일 (토) – 3월 14일 (일) · 1박",
      "평일 약 14만, 금·토 약 16만, 연휴 전날 약 18만",
      "만실인 날 없음",
      "1박부터 예약 가능",
    ]);
    expect(choice().getByText("달력", { selector: "p" })).toBeVisible();
  });

  it("lists the flows under their catalog tab, not in the header", async () => {
    const user = renderGuide("/");
    const tabs = within(await screen.findByRole("group", { name: "카테고리" }));
    expect(screen.queryByRole("link", { name: "사용 흐름" })).toBeNull();
    expect(screen.queryByRole("link", { name: /^호텔 객실 예약하기/ })).toBeNull();
    await user.click(tabs.getByRole("button", { name: "사용 흐름" }));
    expect(screen.getByRole("heading", { level: 2, name: "사용 흐름" })).toBeVisible();
    expect(screen.getByRole("link", { name: /^호텔 객실 예약하기/ })).toHaveAttribute(
      "href",
      "/guides/hotel-booking",
    );
  });

  it("opens the flows tab from the old index address and filters it by a search", async () => {
    const user = renderGuide("/guides");
    expect(await screen.findByRole("link", { name: /^호텔 객실 예약하기/ })).toHaveAttribute(
      "href",
      "/guides/hotel-booking",
    );
    expect(screen.getByRole("link", { name: /^운동화 상세에서 주문까지/ })).toHaveAttribute(
      "href",
      "/guides/sneaker-checkout",
    );
    expect(screen.getAllByRole("list", { name: "흐름" })[3]!.textContent).toBe(
      "날짜 고르기→인원 정하기→요금 확인→예약",
    );
    await user.type(screen.getByRole("searchbox"), "예약");
    expect(
      within(screen.getByRole("list", { name: "사용 흐름" }))
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(["호텔 객실 예약하기"]);
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/hotel-booking"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should guests pick the dates of a stay?",
    );
    expect(screen.getByRole("radio", { name: "Date chips" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Date Range Picker" })).toBeInTheDocument();
  });
});
