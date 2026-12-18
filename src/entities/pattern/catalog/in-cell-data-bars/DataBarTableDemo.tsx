import { DataBarTable } from "@/shared/ui/patterns/in-cell-data-bars/DataBarTable";

interface Branch {
  readonly name: string;
  /** 2026 sales, in 만 원. */
  readonly sales: number;
  /** Change from 2025, in percent. */
  readonly change: number;
}

const BRANCHES: readonly Branch[] = [
  { name: "연남", sales: 14700, change: 18 },
  { name: "망원", sales: 9650, change: 6 },
  { name: "합정", sales: 12170, change: -4 },
  { name: "성수", sales: 19740, change: 24 },
  { name: "여의도", sales: 14350, change: -9 },
  { name: "잠실", sales: 17450, change: 11 },
];

export function DataBarTableDemo() {
  return (
    <div className="w-full max-w-sm">
      <DataBarTable
        caption="2026년 지점별 매출(단위: 만 원)"
        rows={BRANCHES}
        rowHeader="지점"
        rowName={(branch) => branch.name}
        defaultSort={{ key: "sales", direction: "descending" }}
        columns={[
          {
            key: "sales",
            label: "연간 매출",
            value: (branch) => branch.sales,
            format: (value) => value.toLocaleString("ko-KR"),
            bar: "magnitude",
          },
          {
            key: "change",
            label: "전년 대비",
            value: (branch) => branch.change,
            format: (value) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}%`,
            bar: "diverging",
          },
        ]}
        labels={{
          sortBy: (label) => `${label} 기준 정렬`,
          sorted: (label, direction) =>
            `${label} ${direction === "descending" ? "높은" : "낮은"} 순`,
        }}
      />
    </div>
  );
}
