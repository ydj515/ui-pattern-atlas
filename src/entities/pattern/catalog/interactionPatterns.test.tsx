import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { FareCalendarDemo } from "@/entities/pattern/catalog/fare-calendar/FareCalendarDemo";
import { FillHandleDemo } from "@/entities/pattern/catalog/fill-handle/FillHandleDemo";
import { InteractiveTranscriptDemo } from "@/entities/pattern/catalog/interactive-transcript/InteractiveTranscriptDemo";
import { MarqueeSelectionDemo } from "@/entities/pattern/catalog/marquee-selection/MarqueeSelectionDemo";
import { MinimapDemo } from "@/entities/pattern/catalog/minimap/MinimapDemo";
import { SeatMapDemo } from "@/entities/pattern/catalog/seat-map/SeatMapDemo";
import { StayAvailabilityDemo } from "@/entities/pattern/catalog/stay-availability/StayAvailabilityDemo";
import { UploadQueueDemo } from "@/entities/pattern/catalog/upload-queue/UploadQueueDemo";
import { WaypointReorderDemo } from "@/entities/pattern/catalog/waypoint-reorder/WaypointReorderDemo";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("SeatMap", () => {
  it("picks C4 and C5, cancels C4, and ignores sold seats", async () => {
    const user = userEvent.setup();
    render(<SeatMapDemo />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("좌석을 골라 주세요");

    await user.click(screen.getByRole("button", { name: "C4 선택 가능" }));
    await user.click(screen.getByRole("button", { name: "C5 선택 가능" }));
    expect(status).toHaveTextContent("선택 좌석 C4, C5");
    expect(status).toHaveTextContent("2명 · 28,000원");

    await user.click(screen.getByRole("button", { name: "C4 선택함" }));
    expect(status).toHaveTextContent("선택 좌석 C5");
    expect(status).toHaveTextContent("1명 · 14,000원");

    const sold = screen.getByRole("button", { name: "C1 예매됨" });
    expect(sold).toHaveAttribute("aria-disabled", "true");
    expect(sold).toHaveTextContent("×");
    await user.click(sold);
    expect(status).toHaveTextContent("선택 좌석 C5");
  });

  it("moves between seats with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<SeatMapDemo />);
    await user.tab();
    expect(screen.getByRole("button", { name: "A1 예매됨" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("button", { name: "C4 선택 가능" })).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByRole("status")).toHaveTextContent("선택 좌석 C4");
  });
});

describe("MarqueeSelection", () => {
  function mockLayout() {
    // Area at (0, 0); tiles 88×72 in three columns, 96px and 80px apart.
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      if (!this.hasAttribute("data-marquee-item")) {
        return DOMRect.fromRect({ x: 0, y: 0, width: 300, height: 200 });
      }
      const index = [...this.parentElement!.querySelectorAll("[data-marquee-item]")].indexOf(this);
      return DOMRect.fromRect({
        x: 12 + (index % 3) * 96,
        y: 12 + Math.floor(index / 3) * 80,
        width: 88,
        height: 72,
      });
    });
  }

  it("selects what the box touches as it grows and shrinks", () => {
    mockLayout();
    render(<MarqueeSelectionDemo />);
    const area = screen.getByRole("group", { name: "사진" });
    const status = screen.getByRole("status");
    fireEvent.pointerDown(area, { clientX: 2, clientY: 2, pointerId: 1 });
    fireEvent.pointerMove(area, { clientX: 60, clientY: 40, pointerId: 1 });
    expect(status).toHaveTextContent("사진 1장 선택됨");
    fireEvent.pointerMove(area, { clientX: 250, clientY: 40, pointerId: 1 });
    expect(status).toHaveTextContent("사진 3장 선택됨");
    fireEvent.pointerMove(area, { clientX: 150, clientY: 40, pointerId: 1 });
    expect(status).toHaveTextContent("사진 2장 선택됨");
    fireEvent.pointerUp(area, { pointerId: 1 });
    expect(screen.getByRole("button", { name: "서울숲.jpg" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("selects by click and clears with Escape", async () => {
    const user = userEvent.setup();
    render(<MarqueeSelectionDemo />);
    await user.click(screen.getByRole("button", { name: "한강.jpg" }));
    await user.click(screen.getByRole("button", { name: "야경.jpg" }));
    expect(screen.getByRole("status")).toHaveTextContent("사진 2장 선택됨");
    await user.keyboard("{Escape}");
    expect(screen.getByRole("status")).toHaveTextContent("빈 곳에서 끌어 여러 장을 고르세요");
  });
});

describe("FillHandle", () => {
  it("previews and fills 6, 8, 10 from the keyboard, keeping focus on the handle", async () => {
    const user = userEvent.setup();
    render(<FillHandleDemo />);
    const handle = screen.getByRole("button", { name: /채우기 핸들/ });
    handle.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowRight}");
    expect(screen.getByRole("row", { name: /입고/ })).toHaveTextContent("246810");
    expect(screen.getByRole("status")).toHaveTextContent("모서리 핸들을 끌어 이어서 채우세요");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("3칸에 6, 8, 10 채움");
    expect(screen.getByRole("button", { name: /채우기 핸들/ })).toHaveFocus();
  });

  it("cancels the preview with Escape", async () => {
    const user = userEvent.setup();
    render(<FillHandleDemo />);
    screen.getByRole("button", { name: /채우기 핸들/ }).focus();
    await user.keyboard("{ArrowRight}{Escape}");
    expect(screen.getByRole("row", { name: /입고/ })).toHaveTextContent(/^입고\(박스\)24$/);
  });
});

describe("Minimap", () => {
  it("pans with the view rectangle and shrinks it when zooming in", async () => {
    const user = userEvent.setup();
    render(<MinimapDemo />);
    const view = screen.getByRole("button", { name: "보이는 영역. 화살표 키로 이동" });
    const canvas = screen.getByTestId("minimap-canvas");
    view.focus();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(canvas.style.transform).toBe("scale(0.6) translate(-40px, -40px)");
    const before = Number.parseFloat(view.style.width);
    await user.click(screen.getByRole("button", { name: "확대" }));
    expect(Number.parseFloat(view.style.width)).toBeLessThan(before);
    expect(canvas.style.transform).toContain("scale(0.8)");
  });
});

describe("UploadQueue", () => {
  it("retries only the failed file", () => {
    vi.useFakeTimers();
    render(<UploadQueueDemo />);
    act(() => vi.advanceTimersByTime(250 * 6));
    expect(screen.getByRole("status")).toHaveTextContent("3개 중 2개 완료 · 1개 실패");
    expect(screen.getByRole("progressbar", { name: "현장 사진.zip" })).toHaveAttribute(
      "aria-valuenow",
      "60",
    );

    fireEvent.click(screen.getByRole("button", { name: "현장 사진.zip 다시 시도" }));
    expect(screen.getByRole("progressbar", { name: "현장 사진.zip" })).toHaveAttribute(
      "aria-valuenow",
      "0",
    );
    expect(screen.getByRole("progressbar", { name: "회의록.pdf" })).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
    act(() => vi.advanceTimersByTime(250 * 10));
    expect(screen.getByRole("status")).toHaveTextContent("3개 중 3개 완료");
  });
});

describe("InteractiveTranscript", () => {
  it("highlights the spoken sentence, seeks on click and pauses following on scroll", () => {
    vi.useFakeTimers();
    render(<InteractiveTranscriptDemo />);
    fireEvent.click(screen.getByRole("button", { name: "재생" }));
    act(() => vi.advanceTimersByTime(7000));
    const list = screen.getByRole("list", { name: "스크립트" });
    expect(within(list).getByRole("button", { current: true })).toHaveTextContent("0:06");

    fireEvent.click(within(list).getByRole("button", { name: /0:18/ }));
    expect(within(list).getByRole("button", { current: true })).toHaveTextContent("0:18");
    expect(screen.getByRole("button", { name: "일시정지" })).toBeInTheDocument();

    fireEvent.wheel(list);
    fireEvent.click(screen.getByRole("button", { name: "현재 문장으로" }));
    expect(screen.queryByRole("button", { name: "현재 문장으로" })).not.toBeInTheDocument();
  });
});

describe("FareCalendar", () => {
  it("shows prices before choosing and marks the cheapest day", async () => {
    const user = userEvent.setup();
    render(<FareCalendarDemo />);
    expect(screen.getByRole("button", { name: "12월 11일 (금), 128,000원" })).toHaveTextContent(
      "12.8만",
    );
    expect(screen.getByRole("button", { name: "12월 15일 (화), 69,000원, 최저가" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "12월 12일 (토), 84,000원" }));
    expect(screen.getByRole("status")).toHaveTextContent("12월 12일 (토) 출발 · 84,000원");

    await user.click(screen.getByRole("button", { name: "다음 주" }));
    expect(screen.getByRole("button", { name: "12월 25일 (금), 매진" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "다음 주" })).toBeDisabled();
  });
});

describe("StayAvailability", () => {
  it("allows a Saturday check-out but not Sunday when Saturday night is sold out", async () => {
    const user = userEvent.setup();
    render(<StayAvailabilityDemo />);
    expect(screen.getByRole("button", { name: "12월 12일 토요일, 이 날 밤 매진" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "12월 11일 금요일" }));
    expect(screen.getByRole("status")).toHaveTextContent("체크아웃은 12일 (토)까지 가능해요");
    expect(screen.getByRole("button", { name: "12월 13일 일요일" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "12월 12일 토요일, 이 날 밤 매진" }));
    expect(screen.getByRole("status")).toHaveTextContent("12월 11일 (금) – 12일 (토) · 1박");
    await user.click(screen.getByRole("button", { name: "다시 고르기" }));
    expect(screen.getByRole("status")).toHaveTextContent("체크인 날짜를 고르세요");
  });
});

describe("WaypointReorder", () => {
  it("reorders from the handle and keeps the selected stop selected", async () => {
    const user = userEvent.setup();
    render(<WaypointReorderDemo />);
    expect(screen.getByRole("status")).toHaveTextContent("총 도보 39분");
    const handle = screen.getByRole("button", { name: /카페 순서 바꾸기/ });
    handle.focus();
    await user.keyboard("{ArrowDown}");
    expect(
      within(screen.getByRole("list", { name: "방문 순서" }))
        .getAllByRole("listitem")
        .map((item) => item.querySelector("button")?.textContent),
    ).toEqual(["숙소", "미술관", "카페", "식당"]);
    expect(screen.getByRole("status")).toHaveTextContent("총 도보 49분");
    expect(screen.getByRole("button", { name: "카페", pressed: true })).toBeInTheDocument();
  });
});
