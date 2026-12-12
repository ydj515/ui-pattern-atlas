import { render, screen, waitFor, within } from "@testing-library/react";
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
    expect(screen.getByText("12월 11일 (금) 23:59까지 무료 취소 · 세금·봉사료 포함")).toBeVisible();

    // The non-refundable rate takes 10% off the stay.
    await user.click(screen.getByRole("radio", { name: "환불 불가 -10%" }));
    expect(screen.getByText("-15,700원")).toBeVisible();
    expect(total()).toHaveTextContent("141,300원");
    expect(screen.getByText("취소하면 환불되지 않아요 · 세금·봉사료 포함")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "예약하기" }));
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "예약 정보 확인" })).toHaveFocus(),
    );
    expect(screen.getByText("환불 불가 요금 (10% 할인) · 취소하면 환불되지 않아요")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "141,300원 결제하기" }));
    const name = screen.getByRole("textbox", { name: /예약자/ });
    expect(name).toHaveFocus();
    expect(name).toHaveAccessibleDescription("예약자 이름을 적어 주세요.");
    await user.type(name, "김민지");
    const phone = screen.getByRole("textbox", { name: /휴대폰 번호/ });
    await user.type(phone, "01012345678");
    expect(phone).toHaveValue("010-1234-5678");
    await user.click(screen.getByRole("radio", { name: "간편결제" }));
    await user.click(screen.getByRole("button", { name: "141,300원 결제하기" }));
    expect(screen.getByRole("checkbox", { name: /결제에 동의해요/ })).toHaveFocus();
    await user.click(screen.getByRole("checkbox", { name: /결제에 동의해요/ }));
    await user.click(screen.getByRole("button", { name: "141,300원 결제하기" }));
    const booked = within(screen.getByRole("region", { name: "예약이 확정됐어요" }));
    expect(booked.getByText("김민지")).toBeVisible();
    await waitFor(() => expect(booked.getByRole("heading")).toHaveFocus());
    expect(booked.getByText("HB-261212-0384")).toBeVisible();
    expect(booked.getByText("12월 12일 (토) 15:00")).toBeVisible();
    expect(booked.getByText("환불 불가 요금 (10% 할인)")).toBeVisible();
    expect(booked.getByText("141,300원")).toBeVisible();
    await user.click(booked.getByRole("button", { name: "캘린더에 추가" }));
    expect(await screen.findByText("캘린더 파일을 받았어요.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "다른 날짜로 예약하기" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "예약하기" })).toHaveFocus());
    expect(total()).toHaveTextContent("0원");
  });

  it("goes back from payment to the dates", async () => {
    const user = renderGuide();
    await screen.findByRole("heading", { level: 1 });
    await user.click(method("날짜 칩"));
    await user.click(screen.getByRole("button", { name: /^이번 주말/, pressed: false }));
    await user.click(screen.getByRole("button", { name: "예약하기" }));
    await user.click(screen.getByRole("button", { name: "날짜 다시 고르기" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "예약하기" })).toHaveFocus());
    expect(total()).toHaveTextContent("157,000원");
  });

  it("only offers the non-refundable rate for tonight", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("radio", { name: "날짜 칩" }));
    await user.click(screen.getByRole("button", { name: /^오늘/, pressed: false }));
    expect(screen.getByRole("radio", { name: "무료 취소" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "환불 불가 -10%" })).toBeChecked();
    expect(screen.getByText("취소하면 환불되지 않아요 · 세금·봉사료 포함")).toBeVisible();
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

  it("moves the focus into the calendar when it opens", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("button", { name: /^체크인 – 체크아웃,/ }));
    const calendar = screen.getByRole("dialog", { name: "숙박 날짜 달력" });
    expect(calendar).toContainElement(document.activeElement as HTMLElement);
    expect(document.activeElement).toBeEnabled();
  });

  it("goes back to the room when a rule changes during payment", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("radio", { name: "날짜 칩" }));
    await user.click(screen.getByRole("button", { name: /^이번 주말/, pressed: false }));
    await user.click(screen.getByRole("button", { name: "예약하기" }));
    expect(screen.getByRole("heading", { name: "예약 정보 확인" })).toBeVisible();
    await user.click(screen.getByLabelText("주말·연휴 요금 차이 큼"));
    expect(screen.queryByRole("heading", { name: "예약 정보 확인" })).not.toBeInTheDocument();
    expect(total()).toHaveTextContent("187,000원");
  });

  it("does not book a typed stay past the booking window", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("radio", { name: "직접 입력" }));
    await user.type(screen.getByLabelText("체크인"), "20280101");
    await user.type(screen.getByLabelText("체크아웃"), "20280102");
    expect(screen.getByText("2027년 11월 30일 체크인까지만 예약할 수 있어요.")).toBeVisible();
    expect(total()).toHaveTextContent("0원");

    // The calendar opens on the last month that can be booked, not on a month all closed.
    await user.click(method("달력"));
    await user.click(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ }));
    expect(screen.getByRole("dialog", { name: "숙박 날짜 달력" })).toHaveTextContent("2027년 11월");
    expect(day("2027년 11월 30일 화요일")).toBeEnabled();
  });

  it("lets the calendar check out the day after the last bookable night", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("button", { name: /^체크인 – 체크아웃,/ }));
    for (let month = 0; month < 11; month += 1) {
      await user.click(screen.getByRole("button", { name: "다음 달" }));
    }
    await user.click(day("2027년 11월 30일 화요일"));
    await user.click(screen.getByRole("button", { name: "다음 달" }));
    await user.click(day("2027년 12월 1일 수요일"));
    expect(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ })).toHaveTextContent(
      "11.30(화) – 12.1(수), 1박",
    );
    // December holds only that check-out; its nights cannot start a stay.
    await user.click(screen.getByRole("button", { name: /^체크인 – 체크아웃,/ }));
    expect(screen.getByRole("button", { name: "다음 달" })).toBeDisabled();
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
    const cards = within(screen.getByRole("list", { name: "사용 흐름" }));
    expect(cards.getByRole("link", { name: /^호텔 객실 예약하기/ })).toHaveAttribute(
      "href",
      "/guides/hotel-booking",
    );
  });

  it("opens the flows tab from the old index address and filters it by a search", async () => {
    const user = renderGuide("/guides");
    const cards = within(await screen.findByRole("list", { name: "사용 흐름" }));
    expect(cards.getByRole("link", { name: /^호텔 객실 예약하기/ })).toHaveAttribute(
      "href",
      "/guides/hotel-booking",
    );
    expect(cards.getByRole("link", { name: /^운동화 상세에서 주문까지/ })).toHaveAttribute(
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
