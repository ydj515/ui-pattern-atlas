import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ChartBrushingDemo } from "@/entities/pattern/catalog/chart-brushing/ChartBrushingDemo";
import { ColumnMappingDemo } from "@/entities/pattern/catalog/column-mapping/ColumnMappingDemo";
import { ImageHotspotsDemo } from "@/entities/pattern/catalog/image-hotspots/ImageHotspotsDemo";
import { OverflowTabsDemo } from "@/entities/pattern/catalog/overflow-tabs/OverflowTabsDemo";
import { RepeatableFieldsDemo } from "@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsDemo";
import { RuleBuilderDemo } from "@/entities/pattern/catalog/rule-builder/RuleBuilderDemo";
import { ScrollShadowsDemo } from "@/entities/pattern/catalog/scroll-shadows/ScrollShadowsDemo";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("RepeatableFields", () => {
  it("adds a row with focus in it and hands focus to the next row on removal", async () => {
    const user = userEvent.setup();
    render(<RepeatableFieldsDemo />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("품목 2개 · 총 수량 12");

    await user.click(screen.getByRole("button", { name: "품목 추가" }));
    const third = screen.getByRole("group", { name: "품목 3" });
    const name = within(third).getByRole("textbox", { name: "품명" });
    expect(name).toHaveFocus();
    await user.keyboard("노트");
    expect(status).toHaveTextContent("품목 3개 · 총 수량 13");

    await user.click(screen.getByRole("button", { name: "품목 2 삭제" }));
    expect(status).toHaveTextContent("품목 2개 · 총 수량 3");
    // 노트 moved up to the second row and keeps the focus.
    const second = screen.getByRole("group", { name: "품목 2" });
    expect(within(second).getByRole("textbox", { name: "품명" })).toHaveValue("노트");
    expect(within(second).getByRole("textbox", { name: "품명" })).toHaveFocus();
  });

  it("respects the minimum and maximum row counts", async () => {
    const user = userEvent.setup();
    render(<RepeatableFieldsDemo />);
    const add = screen.getByRole("button", { name: "품목 추가" });
    for (let count = 2; count < 5; count += 1) await user.click(add);
    expect(add).toBeDisabled();

    for (let count = 5; count > 1; count -= 1) {
      await user.click(screen.getByRole("button", { name: `품목 ${count} 삭제` }));
    }
    expect(screen.getByRole("button", { name: "품목 1 삭제" })).toBeDisabled();
    expect(add).toBeEnabled();
  });
});

describe("ColumnMapping", () => {
  it("previews the first row once 연락처 is connected to 휴대전화 번호", async () => {
    const user = userEvent.setup();
    render(<ColumnMappingDemo />);
    const preview = within(screen.getByRole("region", { name: "첫 행 미리보기" }));
    expect(screen.getByRole("status")).toHaveTextContent("2개 중 1개 연결");
    expect(preview.getByText("연결 안 됨")).toBeInTheDocument();

    const phone = screen.getByLabelText("휴대전화 번호");
    // 이름 is already used by 고객 이름, so it cannot be picked twice.
    expect(within(phone).getByRole("option", { name: "이름" })).toBeDisabled();
    await user.selectOptions(phone, "연락처");
    expect(preview.getByText("010-2481-3579")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("2개 중 2개 연결");

    await user.selectOptions(phone, "");
    expect(preview.getByText("연결 안 됨")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("2개 중 1개 연결");
  });
});

describe("RuleBuilder", () => {
  it("counts the intersection, then the union, of the added rules", async () => {
    const user = userEvent.setup();
    render(<RuleBuilderDemo />);
    const status = screen.getByRole("status");
    const add = screen.getByRole("button", { name: "조건 추가" });
    expect(status).toHaveTextContent("대상 고객 12명");

    await user.click(add);
    await user.click(screen.getByRole("button", { name: "서울 거주" }));
    expect(status).toHaveTextContent("대상 고객 6명");
    expect(add).toHaveFocus();

    await user.click(add);
    expect(screen.queryByRole("button", { name: "서울 거주" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "최근 30일 구매" }));
    expect(status).toHaveTextContent("대상 고객 3명");

    await user.click(screen.getByRole("radio", { name: "하나 이상 충족" }));
    expect(status).toHaveTextContent("대상 고객 8명");

    await user.click(screen.getByRole("button", { name: "서울 거주 조건 삭제" }));
    expect(status).toHaveTextContent("대상 고객 5명");
    expect(add).toHaveFocus();
  });

  it("closes the rule list with Escape", async () => {
    const user = userEvent.setup();
    render(<RuleBuilderDemo />);
    const add = screen.getByRole("button", { name: "조건 추가" });
    await user.click(add);
    expect(add).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(add).toHaveAttribute("aria-expanded", "false");
    expect(add).toHaveFocus();
  });
});

describe("OverflowTabs", () => {
  it("moves trailing tabs into 더 보기 and keeps the picked tab visible on the button", async () => {
    // jsdom has no layout: size tab text at 14px a character and the row from the panel width.
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      return (this.textContent?.length ?? 0) * 14 + 24 + (this.className.includes("pr-7") ? 16 : 0);
    });
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (
      this: HTMLElement,
    ) {
      const panel = this.closest("section");
      return panel?.style.width ? Number.parseFloat(panel.style.width) - 26 : 0;
    });

    const user = userEvent.setup();
    render(<OverflowTabsDemo />);
    expect(screen.getAllByRole("tab")).toHaveLength(5);
    expect(screen.queryByRole("button", { name: /더 보기/ })).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("패널 폭"), { target: { value: "240" } });
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual(["개요", "댓글"]);

    const more = screen.getByRole("button", { name: "더 보기" });
    await user.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "활동 기록" }));

    expect(screen.getByRole("button", { name: "더 보기, 활동 기록 선택됨" })).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "활동 기록" })).toHaveTextContent(
      "김서연 님이 일정을 수정했어요",
    );
    expect(screen.getByRole("tab", { name: "개요" })).toHaveAttribute("aria-selected", "false");
  });
});

describe("ChartBrushing", () => {
  it("narrows the order list to the brushed period from the keyboard pickers", async () => {
    const user = userEvent.setup();
    render(<ChartBrushingDemo />);
    const list = screen.getByRole("list", { name: "거래 목록" });
    expect(screen.getByRole("status")).toHaveTextContent("11월 전체거래 60건 · 4,392,000원");
    expect(screen.getByRole("button", { name: "전체 보기" })).toBeDisabled();

    await user.selectOptions(screen.getByLabelText("시작일"), "10일");
    await user.selectOptions(screen.getByLabelText("종료일"), "16일");
    expect(screen.getByRole("status")).toHaveTextContent("11월 10일 – 16일거래 14건 · 1,008,000원");
    const orders = within(list).getAllByRole("listitem");
    expect(orders).toHaveLength(14);
    expect(orders[0]).toHaveTextContent("11월 10일 · 주문 1019");

    await user.click(screen.getByRole("button", { name: "전체 보기" }));
    expect(within(list).getAllByRole("listitem")).toHaveLength(60);
  });

  it("selects the dragged interval on the chart", () => {
    render(<ChartBrushingDemo />);
    const chart = screen.getByRole("img", { name: "11월 매출" });
    vi.spyOn(chart, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({ x: 0, y: 0, width: 320, height: 120 }),
    );
    // Day n sits at 8 + (n - 1) / 29 * 304 in the 320-wide viewBox.
    fireEvent.pointerDown(chart, { clientX: 8 + (9 / 29) * 304, pointerId: 1 });
    fireEvent.pointerMove(chart, { clientX: 8 + (15 / 29) * 304, pointerId: 1 });
    fireEvent.pointerUp(chart, { pointerId: 1 });
    expect(screen.getByRole("status")).toHaveTextContent("11월 10일 – 16일거래 14건");
  });
});

describe("ImageHotspots", () => {
  it("swaps the note between markers and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(<ImageHotspotsDemo />);
    const lens = screen.getByRole("button", { name: "렌즈" });
    await user.click(lens);
    expect(lens).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "렌즈" })).toHaveTextContent("35mm 단렌즈");

    const dial = screen.getByRole("button", { name: "다이얼" });
    await user.click(dial);
    expect(screen.queryByRole("region", { name: "렌즈" })).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "다이얼" })).toHaveTextContent("촬영 모드");

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("region", { name: "다이얼" })).not.toBeInTheDocument();
    expect(dial).toHaveFocus();
  });
});

describe("ScrollShadows", () => {
  it("shades only the edges with hidden content", () => {
    render(<ScrollShadowsDemo />);
    const region = screen.getByRole("region", { name: "이번 주 공지" });
    expect(region).toHaveAttribute("tabindex", "0");
    Object.defineProperty(region, "scrollHeight", { configurable: true, value: 400 });
    Object.defineProperty(region, "clientHeight", { configurable: true, value: 176 });
    const [top, bottom] = region.parentElement!.querySelectorAll('[aria-hidden="true"]');

    const scrollTo = (position: number) => {
      region.scrollTop = position;
      fireEvent.scroll(region);
    };
    scrollTo(0);
    expect(top).toHaveClass("opacity-0");
    expect(bottom).toHaveClass("opacity-100");
    scrollTo(100);
    expect(top).toHaveClass("opacity-100");
    expect(bottom).toHaveClass("opacity-100");
    scrollTo(224);
    expect(top).toHaveClass("opacity-100");
    expect(bottom).toHaveClass("opacity-0");
  });
});
