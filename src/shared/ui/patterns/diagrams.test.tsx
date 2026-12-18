import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { FishboneDiagramDemo } from "@/entities/pattern/catalog/fishbone-diagram/FishboneDiagramDemo";
import { FlowchartDemo } from "@/entities/pattern/catalog/flowchart/FlowchartDemo";
import { MindMapDemo } from "@/entities/pattern/catalog/mind-map/MindMapDemo";
import { SwimlaneDiagramDemo } from "@/entities/pattern/catalog/swimlane-diagram/SwimlaneDiagramDemo";
import { TwoByTwoMatrixDemo } from "@/entities/pattern/catalog/two-by-two-matrix/TwoByTwoMatrixDemo";
import { quadrantAfterKey } from "@/shared/ui/patterns/two-by-two-matrix/TwoByTwoMatrix";

describe("Flowchart", () => {
  it("follows the answers to an end and starts over", async () => {
    const user = userEvent.setup();
    render(<FlowchartDemo />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("구매 7일 이내인가요?");
    expect(screen.getByRole("button", { name: "처음부터" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "예" }));
    expect(status).toHaveTextContent("포장을 뜯었나요?");
    await user.click(screen.getByRole("button", { name: "아니오" }));
    expect(status).toHaveTextContent("결과: 전액 환불");
    expect(screen.queryByRole("button", { name: "예" })).not.toBeInTheDocument();
    const restart = screen.getByRole("button", { name: "처음부터" });
    expect(restart).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(status).toHaveTextContent("구매 7일 이내인가요?");
    expect(screen.getByRole("button", { name: "예" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "아니오" }));
    expect(status).toHaveTextContent("결과: 교환만 안내");
  });

  it("lists every step and where each answer leads", () => {
    render(<FlowchartDemo />);
    const steps = within(screen.getByRole("list", { name: "단계와 갈림길" })).getAllByRole(
      "listitem",
    );
    expect(steps).toHaveLength(6);
    expect(steps[1]).toHaveTextContent(
      "구매 7일 이내인가요? 예: 포장을 뜯었나요?, 아니오: 교환만 안내",
    );
    expect(steps[1]).toHaveAttribute("aria-current", "step");
  });
});

describe("MindMap", () => {
  it("unfolds and folds branches, one at a time or all at once", async () => {
    const user = userEvent.setup();
    render(<MindMapDemo />);
    const dates = screen.getByRole("button", { name: /일정/ });
    expect(dates).toHaveAttribute("aria-expanded", "false");
    expect(dates).toHaveTextContent("+2");
    expect(screen.queryByText("12월 6일 오픈")).not.toBeInTheDocument();

    await user.click(dates);
    expect(dates).toHaveAttribute("aria-expanded", "true");
    expect(
      within(screen.getByRole("list", { name: "일정" })).getAllByRole("listitem"),
    ).toHaveLength(2);
    expect(screen.getByText("12월 6일 오픈")).toBeInTheDocument();

    screen.getByRole("button", { name: /홍보/ }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("사전 예약 300명")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "모두 접기" }));
    expect(screen.queryByText("12월 6일 오픈")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "모두 펼치기" }));
    expect(screen.getByText("임대 900만 원")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "모두 접기" })).toBeInTheDocument();
  });
});

describe("SwimlaneDiagram", () => {
  it("steps through the process and names each hand-off", async () => {
    const user = userEvent.setup();
    render(<SwimlaneDiagramDemo />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("1/6 · 고객 주문");
    expect(screen.getByRole("button", { name: "이전" })).toBeDisabled();

    const next = screen.getByRole("button", { name: "다음" });
    await user.click(next);
    expect(status).toHaveTextContent("2/6 · 꽃집 제작 · 고객에서 넘어옴");
    await user.click(next);
    await user.click(next);
    await user.click(next);
    expect(status).toHaveTextContent("5/6 · 배송 기사 픽업 · 꽃집에서 넘어옴");
    await user.click(next);
    expect(status).toHaveTextContent("6/6 · 배송 기사 배달");
    expect(status).not.toHaveTextContent("넘어옴");
    expect(next).toBeDisabled();
    expect(screen.getByRole("button", { name: "이전" })).toHaveFocus();

    const steps = within(screen.getByRole("list", { name: "진행 순서" })).getAllByRole("listitem");
    expect(steps[2]).toHaveTextContent("고객: 사진 확인");
    expect(steps[5]).toHaveAttribute("aria-current", "step");
  });
});

describe("TwoByTwoMatrix", () => {
  it("maps arrow keys to the neighbouring quadrant", () => {
    expect(quadrantAfterKey("bottom-right", "ArrowUp")).toBe("top-right");
    expect(quadrantAfterKey("bottom-right", "ArrowLeft")).toBe("bottom-left");
    expect(quadrantAfterKey("top-left", "ArrowUp")).toBeUndefined();
    expect(quadrantAfterKey("top-left", "ArrowRight")).toBe("top-right");
  });

  it("moves an item with the keyboard and keeps focus on it", async () => {
    const user = userEvent.setup();
    render(<TwoByTwoMatrixDemo />);
    const quadrant = (name: RegExp) => screen.getByRole("region", { name });
    expect(quadrant(/미루기/)).toHaveAccessibleName("미루기 (영향도 낮음, 노력 많음)");
    expect(within(quadrant(/미루기/)).getAllByRole("listitem")).toHaveLength(2);

    screen.getByRole("button", { name: "알림 끄기 설정" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(
      within(quadrant(/계획하기/)).getByRole("button", { name: "알림 끄기 설정" }),
    ).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    const moved = within(quadrant(/바로 하기/)).getByRole("button", { name: "알림 끄기 설정" });
    expect(moved).toHaveFocus();
    expect(moved).toHaveAccessibleDescription("방향키로 다른 칸에 옮깁니다");
    expect(screen.getByRole("status")).toHaveTextContent("알림 끄기 설정 → 바로 하기");
    expect(within(quadrant(/미루기/)).getAllByRole("listitem")).toHaveLength(1);
  });

  it("drops a dragged item in the quadrant under the pointer", () => {
    render(<TwoByTwoMatrixDemo />);
    const cells = screen.getAllByRole("region");
    // Lay the four quadrants out as a 200×200 grid: top-left, top-right, bottom-left, bottom-right.
    cells.forEach((cell, index) => {
      const left = (index % 2) * 100;
      const top = Math.floor(index / 2) * 100;
      cell.getBoundingClientRect = () =>
        ({ left, top, right: left + 100, bottom: top + 100 }) as DOMRect;
    });
    const item = screen.getByRole("button", { name: "다크 모드" });
    fireEvent.pointerDown(item, { pointerId: 1, clientX: 150, clientY: 150 });
    fireEvent.pointerMove(item, { pointerId: 1, clientX: 50, clientY: 40 });
    expect(cells[0]).toHaveClass("border-blue-500");
    fireEvent.pointerUp(item, { pointerId: 1, clientX: 50, clientY: 40 });
    expect(within(cells[0]!).getByRole("button", { name: "다크 모드" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("다크 모드 → 바로 하기");
  });
});

describe("FishboneDiagram", () => {
  it("shows the causes of the chosen category, by pointer and by arrow keys", async () => {
    const user = userEvent.setup();
    render(<FishboneDiagramDemo />);
    expect(screen.getByText("주말 픽업 대기 25분")).toBeInTheDocument();
    const tablist = screen.getByRole("tablist", { name: "원인 범주" });
    expect(within(tablist).getAllByRole("tab")).toHaveLength(4);
    expect(screen.getByRole("tab", { name: "사람" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "사람" })).toHaveTextContent("주말 인원 2명 부족");

    await user.click(screen.getByRole("tab", { name: "설비" }));
    expect(screen.getByRole("tabpanel", { name: "설비" })).toHaveTextContent(
      "그라인더 1대뿐주문 알림음 작음",
    );

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "재료" })).toHaveFocus();
    expect(screen.getByRole("tabpanel", { name: "재료" })).toHaveTextContent("오후 우유 품절");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "사람" })).toHaveFocus();
    await user.keyboard("{End}");
    expect(screen.getByRole("tab", { name: "재료" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "사람" })).toHaveAttribute("tabindex", "-1");
  });
});
