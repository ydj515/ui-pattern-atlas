import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same branches as DataBarTableDemo: 2026 sales in 만 원 and the change from 2025 in percent.
const BRANCHES = [
  { name: "연남", sales: 14700, change: 18 },
  { name: "망원", sales: 9650, change: 6 },
  { name: "합정", sales: 12170, change: -4 },
  { name: "성수", sales: 19740, change: 24 },
  { name: "여의도", sales: 14350, change: -9 },
  { name: "잠실", sales: 17450, change: 11 },
];
const MAX_SALES = Math.max(...BRANCHES.map((branch) => branch.sales));
const MAX_CHANGE = Math.max(...BRANCHES.map((branch) => Math.abs(branch.change)));
const GRID = { gridTemplateColumns: "28px 66px 64px" };
const SORTS = [
  { key: "sales", direction: "descending" },
  { key: "change", direction: "descending" },
  { key: "change", direction: "ascending" },
] as const;

function Screen({ step }: { readonly step: 0 | 1 | 2 }) {
  const sort = SORTS[step];
  const rows = BRANCHES.toSorted((left, right) => {
    const difference = left[sort.key] - right[sort.key];
    return sort.direction === "ascending" ? difference : -difference;
  });
  const arrow = (key: string) =>
    sort.key === key ? (sort.direction === "descending" ? "↓" : "↑") : "↕";
  return (
    <div className="absolute inset-x-[8px] top-[4px] text-[5.5px] tabular-nums">
      <p className="h-[9px] font-medium whitespace-nowrap">2026년 지점별 매출(단위: 만 원)</p>
      <div
        style={GRID}
        className="grid h-[10px] items-center border-b border-slate-200 text-right text-slate-500"
      >
        <span className="text-left">지점</span>
        {(["sales", "change"] as const).map((key) => (
          <span key={key} className={sort.key === key ? "text-slate-900" : ""}>
            {key === "sales" ? "연간 매출" : "전년 대비"}{" "}
            <span className={sort.key === key ? "text-blue-700" : "text-slate-400"}>
              {arrow(key)}
            </span>
          </span>
        ))}
      </div>
      {rows.map((branch) => (
        <div
          key={branch.name}
          style={GRID}
          className="grid h-[13px] items-center border-b border-slate-100"
        >
          <span className="font-medium">{branch.name}</span>
          <span className="relative ml-[4px] flex h-[9px] items-center justify-end px-[2px]">
            <span
              className="absolute inset-y-0 left-0 rounded-[1px] bg-sky-200"
              style={{ width: `${(branch.sales / MAX_SALES) * 100}%` }}
            />
            <span className="relative">{branch.sales.toLocaleString("ko-KR")}</span>
          </span>
          <span className="ml-[4px] flex h-[9px] items-center gap-[2px]">
            <span className="relative h-[7px] flex-1">
              <span className="absolute inset-y-0 left-1/2 w-px bg-slate-300" />
              <span
                className={`absolute inset-y-[1px] rounded-[1px] ${branch.change < 0 ? "right-1/2 bg-rose-300" : "left-1/2 bg-emerald-300"}`}
                style={{ width: `${(Math.abs(branch.change) / MAX_CHANGE) * 50}%` }}
              />
            </span>
            <span className="w-[16px] shrink-0 text-right">
              {branch.change > 0 ? "+" : "−"}
              {Math.abs(branch.change)}%
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Same flow as DataBarTableDemo: sorted by 연간 매출, then by 전년 대비 twice (gains first,
 * then losses first). Each bar travels with its row, and losses point left of the centre line.
 */
export function DataBarTableThumbnail() {
  return (
    <ThumbnailSequence
      rest={0}
      frames={[
        { screen: <Screen step={0} />, target: [150, 16] },
        { screen: <Screen step={1} />, target: [150, 16] },
        { screen: <Screen step={2} />, target: [88, 16] },
      ]}
    />
  );
}
