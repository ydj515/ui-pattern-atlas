import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { ChartDrilldownDemo } from "@/entities/pattern/catalog/chart-drilldown/ChartDrilldownDemo";
import { CrossFilterDemo } from "@/entities/pattern/catalog/cross-filtering/CrossFilterDemo";
import { SankeyDiagramDemo } from "@/entities/pattern/catalog/sankey-diagram/SankeyDiagramDemo";
import { WhatIfSliderDemo } from "@/entities/pattern/catalog/what-if-slider/WhatIfSliderDemo";
import { ChartDrilldown } from "@/shared/ui/patterns/chart-drilldown/ChartDrilldown";
import { layoutSankey } from "@/shared/ui/patterns/sankey-diagram/SankeyDiagram";

describe("CrossFilter", () => {
  const metric = (name: string) => screen.getByText(name, { selector: "dt" }).nextElementSibling;

  it("narrows every panel to the pressed store and back", async () => {
    const user = userEvent.setup();
    render(<CrossFilterDemo />);
    const status = screen.getByRole("status");
    const seongsu = screen.getByRole("button", { name: /^성수/ });
    const clear = screen.getByRole("button", { name: "전체 보기" });

    expect(status).toHaveTextContent("이번 주 전체 매장 4곳");
    expect(metric("매출")).toHaveTextContent("1,717만 원");
    expect(metric("주문")).toHaveTextContent("2,298건");
    expect(clear).toBeDisabled();

    await user.click(seongsu);
    expect(seongsu).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^연남/ })).toHaveAttribute("aria-pressed", "false");
    expect(status).toHaveTextContent("성수 매장만 보는 중 · 전체 매출의 35%");
    expect(metric("매출")).toHaveTextContent("594만 원");
    expect(metric("주문")).toHaveTextContent("861건");
    expect(metric("객단가")).toHaveTextContent("6,900원");
    const trend = within(screen.getByRole("region", { name: "요일별 매출" }));
    expect(trend.getByText("월").nextElementSibling).toHaveTextContent("88만 원");
    const menus = within(screen.getByRole("region", { name: "메뉴별 비중" }));
    expect(menus.getAllByRole("listitem")[0]).toHaveTextContent("커피64%");

    // Pressing the same store again shows every store.
    await user.click(seongsu);
    expect(seongsu).toHaveAttribute("aria-pressed", "false");
    expect(metric("매출")).toHaveTextContent("1,717만 원");
    expect(menus.getAllByRole("listitem")[0]).toHaveTextContent("커피51%");
  });

  it("switches stores and clears from the keyboard", async () => {
    const user = userEvent.setup();
    render(<CrossFilterDemo />);
    screen.getByRole("button", { name: /^망원/ }).focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("망원 매장만 보는 중 · 전체 매출의 17%");
    await user.tab();
    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: /^합정/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: /^망원/ })).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("button", { name: "전체 보기" }));
    expect(screen.getByRole("status")).toHaveTextContent("이번 주 전체 매장 4곳");
  });
});

describe("ChartDrilldown", () => {
  it("opens a bar's breakdown, then goes back along the path", async () => {
    const user = userEvent.setup();
    render(<ChartDrilldownDemo />);
    const path = screen.getByRole("navigation", { name: "단계" });
    expect(screen.getByRole("heading", { name: "매장별 매출" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^성수/ }));
    const groups = screen.getByRole("heading", { name: "메뉴 분류별 매출" });
    expect(groups).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("전체 매장 › 성수 · 메뉴 분류별 매출 4개");
    expect(within(path).getByText("성수")).toHaveAttribute("aria-current", "location");

    await user.click(screen.getByRole("button", { name: /^커피/ }));
    expect(screen.getByRole("heading", { name: "메뉴별 매출" })).toHaveFocus();
    // Menus are the last level: their bars are rows, not buttons, and add up to the group.
    expect(screen.queryByRole("button", { name: /아메리카노/ })).not.toBeInTheDocument();
    expect(screen.getByText("아메리카노").parentElement).toHaveTextContent("220만 원");
    expect(screen.getByText("콜드브루").parentElement).toHaveTextContent("46만 원");

    // Going up returns focus to the bar we came out of.
    await user.click(within(path).getByRole("button", { name: "성수" }));
    expect(screen.getByRole("button", { name: /^커피/ })).toHaveFocus();
    await user.click(within(path).getByRole("button", { name: "전체 매장" }));
    expect(screen.getByRole("button", { name: /^성수/ })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("전체 매장 · 매장별 매출 4개");
  });

  it("returns focus to the right bar when leaf rows come before it", async () => {
    const user = userEvent.setup();
    render(
      <ChartDrilldown
        root={{
          label: "전체",
          value: 30,
          childrenTitle: "매장별 매출",
          children: [
            { label: "연남", value: 10 },
            {
              label: "성수",
              value: 20,
              childrenTitle: "메뉴 분류별 매출",
              children: [{ label: "커피", value: 20 }],
            },
          ],
        }}
        labels={{
          path: "단계",
          open: (node) => `${node.childrenTitle} 보기`,
          status: (path, node) => `${path.join(" › ")} · ${node.childrenTitle}`,
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: /^성수/ }));
    await user.click(screen.getByRole("button", { name: "전체" }));
    expect(screen.getByRole("button", { name: /^성수/ })).toHaveFocus();
  });

  it("works with the keyboard alone", async () => {
    const user = userEvent.setup();
    render(<ChartDrilldownDemo />);
    await user.tab();
    expect(screen.getByRole("button", { name: /^연남/ })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: "메뉴 분류별 매출" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "전체 매장" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: /^연남/ })).toHaveFocus();
  });
});

describe("WhatIfSlider", () => {
  it("recalculates the projection next to the baseline", async () => {
    const user = userEvent.setup();
    render(<WhatIfSliderDemo />);
    const price = screen.getByRole("slider", { name: "객단가" });
    const status = screen.getByRole("status");
    const reset = screen.getByRole("button", { name: "되돌리기" });
    expect(status).toHaveTextContent("지금 그대로 · 120건 × 7,000원 × 30일");
    expect(reset).toBeDisabled();

    fireEvent.change(price, { target: { value: "8000" } });
    expect(price).toHaveAttribute("aria-valuetext", "8,000원");
    expect(status).toHaveTextContent("지금보다 360만 원 많음(+14%) · 120건 × 8,000원 × 30일");
    expect(screen.getAllByText("2,520만 원")).toHaveLength(1);
    expect(screen.getByText("2,880만 원")).toBeInTheDocument();

    const orders = screen.getByRole("slider", { name: "하루 주문" });
    fireEvent.change(orders, { target: { value: "80" } });
    expect(orders).toHaveAttribute("aria-valuetext", "80건");
    expect(status).toHaveTextContent("지금보다 600만 원 적음(−24%) · 80건 × 8,000원 × 30일");

    await user.click(reset);
    expect(price).toHaveValue("7000");
    expect(orders).toHaveValue("120");
    expect(status).toHaveTextContent("지금 그대로");
    expect(reset).toBeDisabled();
  });
});

describe("SankeyDiagram", () => {
  it("sizes bands by their value on one scale", () => {
    const { nodes, links } = layoutSankey(
      [
        { id: "a", label: "A", column: 0 },
        { id: "b", label: "B", column: 0 },
        { id: "c", label: "C", column: 1 },
      ],
      [
        { source: "a", target: "c", value: 30 },
        { source: "b", target: "c", value: 10 },
      ],
    );
    expect(links[0]!.width / links[1]!.width).toBeCloseTo(3);
    const c = nodes.find((node) => node.id === "c")!;
    expect(c.value).toBe(40);
    expect(c.height).toBeCloseTo(links[0]!.width + links[1]!.width);
    // Incoming bands stack on the target without overlapping.
    expect(links[1]!.y1 - links[0]!.y1).toBeCloseTo((links[0]!.width + links[1]!.width) / 2);
  });

  it("describes each stage and flow in words", async () => {
    const user = userEvent.setup();
    const { container } = render(<SankeyDiagramDemo />);
    expect(screen.getByText("주문 860건 중 취소 36건")).toBeInTheDocument();

    const delivery = screen.getByRole("img", { name: /^배달 280건/ });
    expect(delivery).toHaveAccessibleName(
      "배달 280건 · 들어옴 자체 앱 60건, 배달앱 220건 · 나감 완료 254건, 취소 26건",
    );
    await user.tab();
    expect(screen.getByRole("img", { name: /^자체 앱/ })).toHaveFocus();
    for (let step = 0; step < 4; step += 1) await user.tab();
    expect(delivery).toHaveFocus();
    expect(screen.getByText(/^배달 280건 · 들어옴/, { selector: "p" })).toBeInTheDocument();

    const bands = container.querySelectorAll("svg path");
    fireEvent.pointerEnter(bands[8]!);
    expect(screen.getByText("배달 → 취소 26건 · 배달 주문의 9%")).toBeInTheDocument();
    expect(bands[8]).toHaveClass("stroke-blue-500/80");
    expect(bands[0]).toHaveClass("stroke-slate-300/30");

    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(12);
    expect(within(table).getAllByRole("row")[9]).toHaveTextContent("배달취소26건");
  });
});
