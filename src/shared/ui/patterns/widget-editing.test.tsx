import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DragToGroupDemo } from "@/entities/pattern/catalog/drag-to-group/DragToGroupDemo";
import { ResizableWidgetDemo } from "@/entities/pattern/catalog/resizable-widget/ResizableWidgetDemo";
import { SnapGridDemo } from "@/entities/pattern/catalog/snap-to-grid/SnapGridDemo";
import { TwoTierSidebarDemo } from "@/entities/pattern/catalog/two-tier-sidebar/TwoTierSidebarDemo";
import { groupOnto, type GroupBoardEntry } from "@/shared/ui/patterns/drag-to-group/DragToGroup";

afterEach(() => {
  vi.restoreAllMocks();
});

const rect = (left: number, top: number, width: number, height: number) =>
  new DOMRect(left, top, width, height);

describe("SnapGrid", () => {
  it("moves a widget cell by cell from the keyboard and refuses a taken cell", async () => {
    const user = userEvent.setup();
    render(<SnapGridDemo />);
    const status = screen.getByRole("status");
    screen.getByRole("button", { name: "날씨 3° 위젯, 1행 1열" }).focus();

    await user.keyboard("{Enter}");
    expect(status).toHaveTextContent("날씨 집음, 1행 1열");
    await user.keyboard("{ArrowDown}");
    expect(status).toHaveTextContent("2행 1열, 일정 있음");
    await user.keyboard("{Enter}");
    expect(status).toHaveTextContent("날씨 제자리 · 일정 칸이 차 있음");
    expect(screen.getByRole("button", { name: "날씨 3° 위젯, 1행 1열" })).toHaveFocus();

    await user.keyboard("{Enter}{ArrowDown}{ArrowRight}{ArrowRight}");
    expect(status).toHaveTextContent("2행 3열");
    await user.keyboard("{Enter}");
    expect(status).toHaveTextContent("날씨 → 2행 3열");
    expect(screen.getByRole("button", { name: "날씨 3° 위젯, 2행 3열" })).toHaveFocus();

    await user.keyboard("{Enter}{ArrowLeft}{Escape}");
    expect(status).toHaveTextContent("날씨 제자리");
    expect(screen.getByRole("button", { name: "날씨 3° 위젯, 2행 3열" })).toBeInTheDocument();
  });

  it("outlines the nearest cell while dragging and settles there on release", () => {
    const { container } = render(<SnapGridDemo />);
    const board = screen.getByRole("group", { name: "홈 화면" });
    vi.spyOn(board, "getBoundingClientRect").mockReturnValue(rect(0, 0, 320, 240));
    const widget = screen.getByRole("button", { name: "걸음 6,240 위젯, 3행 4열" });

    fireEvent.pointerDown(widget, { button: 0, clientX: 280, clientY: 200, pointerId: 1 });
    // 150px left and 75px up on 80px cells: two columns and one row away.
    fireEvent.pointerMove(widget, { clientX: 130, clientY: 125, pointerId: 1 });
    const target = container.querySelector<HTMLElement>("[data-snap-target]");
    expect(target?.style.left).toBe("25%");
    expect(target?.style.top).toMatch(/^33\.33/);
    expect(widget.style.transform).toBe("translate(-150px, -75px)");

    fireEvent.pointerUp(widget, { clientX: 130, clientY: 125, pointerId: 1 });
    expect(container.querySelector("[data-snap-target]")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("걸음 → 2행 2열");
    expect(screen.getByRole("button", { name: "걸음 6,240 위젯, 2행 2열" })).toBeInTheDocument();
  });
});

describe("DragToGroup", () => {
  const app = (id: string): GroupBoardEntry => ({
    kind: "item",
    item: { id, name: id, icon: null },
  });

  it("groups two items in the target's place and adds more to the group", () => {
    const first = groupOnto([app("a"), app("b"), app("c")], "c", "a", "");
    expect(first?.entries.map((entry) => entry.kind)).toEqual(["group", "item"]);
    expect(first?.group.items.map((item) => item.id)).toEqual(["a", "c"]);
    const second = groupOnto(first!.entries, "b", first!.group.id, "");
    expect(second?.entries).toHaveLength(1);
    expect(second?.group.items.map((item) => item.id)).toEqual(["a", "c", "b"]);
    expect(groupOnto(second!.entries, second!.group.id, "a", "")).toBeNull();
  });

  it("makes a group from the keyboard, then names and opens it", async () => {
    const user = userEvent.setup();
    render(<DragToGroupDemo />);
    const status = screen.getByRole("status");
    screen.getByRole("button", { name: "버스" }).focus();

    await user.keyboard("{Enter}");
    expect(status).toHaveTextContent("버스 집음");
    await user.keyboard("{ArrowUp}");
    expect(status).toHaveTextContent("음악 위");
    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}");
    expect(status).toHaveTextContent("지하철 위");
    await user.keyboard("{Enter}");
    expect(status).toHaveTextContent("새 그룹 만듦 · 지하철, 버스");
    expect(screen.queryByRole("button", { name: "버스" })).not.toBeInTheDocument();
    const group = await screen.findByRole("button", { name: "새 그룹, 앱 2개" });
    await vi.waitFor(() => expect(group).toHaveFocus());

    await user.click(group);
    expect(group).toHaveAttribute("aria-expanded", "true");
    await user.type(screen.getByRole("textbox", { name: "그룹 이름" }), "교통");
    expect(screen.getByRole("button", { name: "교통, 앱 2개" })).toBeInTheDocument();
    const panel = screen.getByRole("region", { name: "교통" });
    expect(within(panel).getByText("지하철")).toBeInTheDocument();
    expect(within(panel).getByText("버스")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("region", { name: "교통" })).not.toBeInTheDocument();
    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: "교통, 앱 2개" })).toHaveFocus(),
    );
  });

  it("cancels with Escape and adds a dragged item to a group", async () => {
    const user = userEvent.setup();
    render(<DragToGroupDemo />);
    screen.getByRole("button", { name: "메모" }).focus();
    await user.keyboard("{Enter}{ArrowLeft}{Escape}");
    expect(screen.getByRole("status")).toHaveTextContent("메모 제자리");

    // Pointer: drop 캘린더 on 지하철, then 메모 on the new group.
    const tiles = () =>
      within(screen.getByRole("list", { name: "앱" }))
        .getAllByRole("button")
        .map((button, index) => {
          vi.spyOn(button, "getBoundingClientRect").mockReturnValue(rect(index * 60, 0, 50, 60));
          return button;
        });
    const calendar = tiles()[1];
    fireEvent.pointerDown(calendar!, { button: 0, clientX: 85, clientY: 20, pointerId: 1 });
    fireEvent.pointerMove(calendar!, { clientX: 25, clientY: 20, pointerId: 1 });
    expect(calendar!.style.transform).toBe("translate(-60px)");
    fireEvent.pointerUp(calendar!, { clientX: 25, clientY: 20, pointerId: 1 });
    expect(screen.getByRole("status")).toHaveTextContent("새 그룹 만듦 · 지하철, 캘린더");

    const group = tiles()[0];
    const memo = screen.getByRole("button", { name: "메모" });
    fireEvent.pointerDown(memo, { button: 0, clientX: 85, clientY: 20, pointerId: 2 });
    fireEvent.pointerMove(memo, { clientX: 25, clientY: 20, pointerId: 2 });
    fireEvent.pointerUp(memo, { clientX: 25, clientY: 20, pointerId: 2 });
    expect(group).toHaveAccessibleName("새 그룹, 앱 3개");
    expect(screen.getByRole("status")).toHaveTextContent("메모 → 새 그룹");
  });
});

describe("ResizableWidget", () => {
  it("resizes in whole cells with the arrow keys and shows more when bigger", async () => {
    const user = userEvent.setup();
    render(<ResizableWidgetDemo />);
    const handle = screen.getByRole("button", { name: "크기 조절, 가로 1칸 · 세로 1칸" });
    expect(screen.queryByText("지난달보다 12만 원 적어요")).not.toBeInTheDocument();

    handle.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status")).toHaveTextContent("가로 2칸 · 세로 1칸");
    expect(screen.getByText("지난달보다 12만 원 적어요")).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "분류별 지출" })).not.toBeInTheDocument();

    await user.keyboard("{ArrowDown}");
    expect(handle).toHaveAccessibleName("크기 조절, 가로 2칸 · 세로 2칸");
    expect(
      within(screen.getByRole("list", { name: "분류별 지출" })).getAllByRole("listitem"),
    ).toHaveLength(3);

    await user.keyboard("{ArrowRight}{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("status")).toHaveTextContent("가로 3칸 · 세로 2칸");
    expect(
      within(screen.getByRole("list", { name: "분류별 지출" })).getAllByRole("listitem"),
    ).toHaveLength(5);

    await user.keyboard("{ArrowLeft}{ArrowLeft}{ArrowLeft}{ArrowUp}{ArrowUp}");
    expect(handle).toHaveAccessibleName("크기 조절, 가로 1칸 · 세로 1칸");
  });

  it("snaps a dragged corner to the nearest cell edge", () => {
    render(<ResizableWidgetDemo />);
    const board = screen.getByRole("group", { name: "홈 화면" });
    vi.spyOn(board, "getBoundingClientRect").mockReturnValue(rect(0, 0, 300, 200));
    const handle = screen.getByRole("button", { name: /크기 조절/ });

    fireEvent.pointerDown(handle, { button: 0, clientX: 95, clientY: 95, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 160, clientY: 60, pointerId: 1, buttons: 1 });
    expect(screen.getByRole("status")).toHaveTextContent("가로 2칸 · 세로 1칸");
    fireEvent.pointerMove(handle, { clientX: 290, clientY: 190, pointerId: 1, buttons: 1 });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(handle).toHaveAccessibleName("크기 조절, 가로 3칸 · 세로 2칸");

    // Moving after release does nothing.
    fireEvent.pointerMove(handle, { clientX: 10, clientY: 10, pointerId: 1 });
    expect(handle).toHaveAccessibleName("크기 조절, 가로 3칸 · 세로 2칸");
  });
});

describe("TwoTierSidebar", () => {
  it("swaps the second column with the chosen section and marks the current page", async () => {
    const user = userEvent.setup();
    render(<TwoTierSidebarDemo />);
    const primary = screen.getByRole("navigation", { name: "가게 관리" });
    expect(within(primary).getByRole("link", { name: "주문" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(
      within(screen.getByRole("navigation", { name: "주문" })).getByRole("link", {
        name: "전체 주문",
      }),
    ).toHaveAttribute("aria-current", "page");

    await user.click(within(primary).getByRole("link", { name: "상품" }));
    expect(screen.queryByRole("navigation", { name: "주문" })).not.toBeInTheDocument();
    const products = screen.getByRole("navigation", { name: "상품" });
    expect(
      within(products)
        .getAllByRole("link")
        .map((link) => link.textContent),
    ).toEqual(["상품 목록", "재고", "카테고리"]);
    expect(within(primary).getByRole("link", { name: "상품" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    expect(screen.getByRole("heading", { name: "상품 목록" })).toBeInTheDocument();

    await user.click(within(products).getByRole("link", { name: "재고" }));
    expect(within(products).getByRole("link", { name: "재고" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(within(products).getByRole("link", { name: "상품 목록" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(screen.getByRole("heading", { name: "재고" })).toBeInTheDocument();
  });
});
