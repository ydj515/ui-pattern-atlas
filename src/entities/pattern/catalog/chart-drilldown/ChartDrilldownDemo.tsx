import {
  ChartDrilldown,
  type DrillNode,
} from "@/shared/ui/patterns/chart-drilldown/ChartDrilldown";

// This week's sales in 만 원: each store by menu group, each group by menu in fixed shares (%).
const MENUS = {
  커피: [
    ["아메리카노", 58],
    ["라테", 30],
    ["콜드브루", 12],
  ],
  음료: [
    ["레몬에이드", 45],
    ["밀크티", 35],
    ["자몽티", 20],
  ],
  디저트: [
    ["크루아상", 50],
    ["치즈케이크", 30],
    ["쿠키", 20],
  ],
  원두: [
    ["하우스 블렌드", 70],
    ["싱글 오리진", 30],
  ],
} as const;
const STORES = [
  ["연남", [211, 83, 138, 27]],
  ["성수", [380, 119, 71, 24]],
  ["망원", [101, 41, 118, 36]],
  ["합정", [184, 81, 81, 22]],
] as const;

const sum = (nodes: readonly DrillNode[]) => nodes.reduce((total, node) => total + node.value, 0);

function menus(group: keyof typeof MENUS, value: number): DrillNode[] {
  const items = MENUS[group].map(([label, share]) => ({
    label,
    value: Math.round((value * share) / 100),
  }));
  // Rounding leftovers go to the best seller so the menus add up to their group.
  const [first, ...rest] = items;
  return first ? [{ ...first, value: first.value + value - sum(items) }, ...rest] : [];
}

const groups = (values: readonly number[]): DrillNode[] =>
  (Object.keys(MENUS) as (keyof typeof MENUS)[]).map((group, index) => {
    const value = values[index] ?? 0;
    return { label: group, value, childrenTitle: "메뉴별 매출", children: menus(group, value) };
  });

const stores = STORES.map(([label, values]) => {
  const children = groups(values);
  return { label, value: sum(children), childrenTitle: "메뉴 분류별 매출", children };
});

const ROOT: DrillNode = {
  label: "전체 매장",
  value: sum(stores),
  childrenTitle: "매장별 매출",
  children: stores,
};

export function ChartDrilldownDemo() {
  return (
    <section
      aria-label="이번 주 카페 매출"
      className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3"
    >
      <ChartDrilldown
        root={ROOT}
        format={(value) => `${value.toLocaleString("ko-KR")}만 원`}
        labels={{
          path: "단계",
          open: (node) => `${node.childrenTitle ?? ""} 보기`,
          status: (path, node) =>
            `${path.join(" › ")} · ${node.childrenTitle ?? ""} ${node.children?.length ?? 0}개`,
        }}
      />
    </section>
  );
}
