import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CrosstabDemo } from "@/entities/pattern/catalog/crosstab/CrosstabDemo";
import { GroupSubtotalsDemo } from "@/entities/pattern/catalog/group-subtotals/GroupSubtotalsDemo";
import { DataBarTableDemo } from "@/entities/pattern/catalog/in-cell-data-bars/DataBarTableDemo";

const rowNames = (table: HTMLElement) =>
  within(table)
    .getAllByRole("rowheader")
    .map((cell) => cell.textContent?.replace("›", ""));

describe("Crosstab", () => {
  it("totals both edges and spells out the crossing under the pointer", () => {
    render(<CrosstabDemo />);
    const table = screen.getByRole("table", { name: "2026년 지점별 분기 매출(단위: 만 원)" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["지점", "1분기", "2분기", "3분기", "4분기", "합계"]);
    expect(within(table).getByRole("row", { name: /^성수/ })).toHaveTextContent(
      "성수4,2804,7105,1305,62019,740",
    );
    expect(within(table).getAllByRole("row").at(-1)).toHaveTextContent(
      "합계20,06021,39022,25024,36088,060",
    );
    expect(screen.getByRole("status")).toHaveTextContent("6개 지점 · 4개 분기 합계 88,060만 원");

    const cell = within(within(table).getByRole("row", { name: /^성수/ })).getAllByRole("cell")[2]!;
    fireEvent.pointerEnter(cell);
    expect(screen.getByRole("status")).toHaveTextContent(
      "성수 3분기 5,130만 원 · 성수 연간의 26% · 3분기 전체의 23%",
    );
    expect(cell.className).toContain("bg-sky-200");
    fireEvent.pointerLeave(table);
    expect(screen.getByRole("status")).toHaveTextContent("88,060만 원");
  });

  it("moves between cells with the arrow keys from a single tab stop", async () => {
    const user = userEvent.setup();
    render(<CrosstabDemo />);
    await user.tab();
    await user.tab();
    await user.tab();
    await user.tab();
    expect(document.activeElement).toHaveTextContent("3,120");
    expect(screen.getByRole("status")).toHaveTextContent("연남 1분기 3,120만 원");
    await user.keyboard("{ArrowDown}{ArrowDown}{ArrowDown}{ArrowRight}{ArrowRight}");
    expect(document.activeElement).toHaveTextContent("5,130");
    expect(screen.getByRole("status")).toHaveTextContent("성수 3분기 5,130만 원");
    await user.keyboard("{End}");
    expect(screen.getByRole("status")).toHaveTextContent("성수 4분기 5,620만 원");
    await user.keyboard("{ArrowRight}{ArrowDown}{ArrowDown}{ArrowDown}");
    expect(screen.getByRole("status")).toHaveTextContent("잠실 4분기 4,880만 원");
    await user.tab();
    expect(screen.getByRole("status")).toHaveTextContent("6개 지점 · 4개 분기 합계");
    await user.tab({ shift: true });
    expect(document.activeElement).toHaveTextContent("4,880");
  });

  it("switches the measure to each cell's share of its row or column", async () => {
    const user = userEvent.setup();
    render(<CrosstabDemo />);
    const table = screen.getByRole("table");
    const seongsu = () => within(table).getByRole("row", { name: /^성수/ });
    await user.click(screen.getByRole("button", { name: "분기 합계 대비" }));
    expect(screen.getByRole("button", { name: "분기 합계 대비" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(within(seongsu()).getAllByRole("cell")[2]).toHaveTextContent("23%");
    expect(within(table).getAllByRole("row").at(-1)).toHaveTextContent("합계100%100%100%100%100%");
    await user.click(screen.getByRole("button", { name: "지점 합계 대비" }));
    expect(within(seongsu()).getAllByRole("cell")[2]).toHaveTextContent("26%");
    expect(within(seongsu()).getAllByRole("cell")[4]).toHaveTextContent("100%");
  });
});

describe("GroupSubtotals", () => {
  it("closes each area with a subtotal and the table with a grand total", () => {
    render(<GroupSubtotalsDemo />);
    const table = screen.getByRole("table", { name: "2026년 권역별 매출(단위: 만 원)" });
    expect(rowNames(table)).toEqual([
      "연남",
      "망원",
      "합정",
      "성수",
      "강북 소계 4곳",
      "여의도",
      "잠실",
      "강남 소계 2곳",
      "전체 합계",
    ]);
    expect(within(table).getByRole("row", { name: /강북 소계/ })).toHaveTextContent(
      "25,91030,35056,260",
    );
    expect(within(table).getByRole("row", { name: /강남 소계/ })).toHaveTextContent(
      "15,54016,26031,800",
    );
    expect(within(table).getByRole("row", { name: /^전체 합계/ })).toHaveTextContent(
      "41,45046,61088,060",
    );
  });

  it("folds an area to its subtotal from the pointer or the keyboard", async () => {
    const user = userEvent.setup();
    render(<GroupSubtotalsDemo />);
    const table = screen.getByRole("table");
    const north = screen.getByRole("button", { name: "강북 소계 4곳" });
    expect(north).toHaveAttribute("aria-expanded", "true");
    expect(north.getAttribute("aria-controls")?.split(" ")).toHaveLength(4);

    await user.click(north);
    expect(north).toHaveAttribute("aria-expanded", "false");
    expect(rowNames(table)).toEqual([
      "강북 소계 4곳",
      "여의도",
      "잠실",
      "강남 소계 2곳",
      "전체 합계",
    ]);
    expect(within(table).getByRole("row", { name: /강북 소계/ })).toHaveTextContent("56,260");

    north.focus();
    await user.keyboard("{Enter}");
    expect(north).toHaveAttribute("aria-expanded", "true");
    expect(rowNames(table)).toContain("연남");
  });

  it("folds every area at once and opens them again", async () => {
    const user = userEvent.setup();
    render(<GroupSubtotalsDemo />);
    const table = screen.getByRole("table");
    await user.click(screen.getByRole("button", { name: "모두 접기" }));
    expect(rowNames(table)).toEqual(["강북 소계 4곳", "강남 소계 2곳", "전체 합계"]);
    expect(screen.getByRole("button", { name: "강남 소계 2곳" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await user.click(screen.getByRole("button", { name: "모두 펼치기" }));
    expect(rowNames(table)).toHaveLength(9);
    expect(screen.getByRole("button", { name: "모두 접기" })).toBeInTheDocument();
  });
});

describe("DataBarTable", () => {
  const barWidth = (row: HTMLElement, column: number) =>
    (within(row).getAllByRole("cell")[column]!.querySelector("[data-bar]") as HTMLElement).style
      .width;

  it("draws each bar against its column's largest value", () => {
    render(<DataBarTableDemo />);
    const table = screen.getByRole("table", { name: "2026년 지점별 매출(단위: 만 원)" });
    expect(within(table).getByRole("columnheader", { name: /연간 매출/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(rowNames(table)).toEqual(["성수", "잠실", "연남", "여의도", "합정", "망원"]);
    const seongsu = within(table).getByRole("row", { name: /^성수/ });
    expect(seongsu).toHaveTextContent("성수19,740+24%");
    expect(barWidth(seongsu, 0)).toBe("100%");
    expect(barWidth(seongsu, 1)).toBe("50%");
    expect(parseFloat(barWidth(within(table).getByRole("row", { name: /^망원/ }), 0))).toBeCloseTo(
      48.89,
      1,
    );
    const yeouido = within(table).getByRole("row", { name: /^여의도/ });
    expect(yeouido).toHaveTextContent("−9%");
    const loss = within(yeouido).getAllByRole("cell")[1]!.querySelector("[data-bar]")!;
    expect(loss.className).toContain("right-1/2");
    expect(loss.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("sorts by a column and keeps every bar with its row", async () => {
    const user = userEvent.setup();
    render(<DataBarTableDemo />);
    const table = screen.getByRole("table");
    const change = screen.getByRole("button", { name: "전년 대비 기준 정렬" });
    await user.click(change);
    expect(rowNames(table)).toEqual(["성수", "연남", "잠실", "망원", "합정", "여의도"]);
    expect(within(table).getByRole("columnheader", { name: /전년 대비/ })).toHaveAttribute(
      "aria-sort",
      "descending",
    );
    expect(within(table).getByRole("columnheader", { name: /연간 매출/ })).not.toHaveAttribute(
      "aria-sort",
    );
    expect(screen.getByRole("status")).toHaveTextContent("전년 대비 높은 순");

    change.focus();
    await user.keyboard("{Enter}");
    expect(rowNames(table)).toEqual(["여의도", "합정", "망원", "잠실", "연남", "성수"]);
    expect(screen.getByRole("status")).toHaveTextContent("전년 대비 낮은 순");
    const seongsu = within(table).getAllByRole("row").at(-1)!;
    expect(seongsu).toHaveTextContent("성수");
    expect(barWidth(seongsu, 0)).toBe("100%");
  });
});
