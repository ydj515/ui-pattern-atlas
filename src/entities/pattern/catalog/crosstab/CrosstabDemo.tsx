import { Crosstab } from "@/shared/ui/patterns/crosstab/Crosstab";

const BRANCHES = ["연남", "망원", "합정", "성수", "여의도", "잠실"];
const QUARTERS = ["1분기", "2분기", "3분기", "4분기"];
// 2026 sales per branch and quarter, in 만 원.
const SALES = [
  [3120, 3480, 3860, 4240],
  [2140, 2380, 2610, 2520],
  [2860, 2940, 3050, 3320],
  [4280, 4710, 5130, 5620],
  [3640, 3520, 3410, 3780],
  [4020, 4360, 4190, 4880],
];
const TOTAL = SALES.flat().reduce((sum, value) => sum + value, 0);

const amount = (value: number) => value.toLocaleString("ko-KR");
const percent = (share: number) => `${Math.round(share * 100)}%`;

export function CrosstabDemo() {
  return (
    <div className="w-full max-w-sm">
      <Crosstab
        caption="2026년 지점별 분기 매출(단위: 만 원)"
        corner="지점"
        rows={BRANCHES}
        columns={QUARTERS}
        values={SALES}
        formatValue={amount}
        labels={{
          total: "합계",
          measure: "표시 기준",
          measures: { value: "금액", rowShare: "지점 합계 대비", columnShare: "분기 합계 대비" },
          summary: `6개 지점 · 4개 분기 합계 ${amount(TOTAL)}만 원`,
          describe: (cell) =>
            `${cell.row} ${cell.column} ${amount(cell.value)}만 원 · ${cell.row} 연간의 ${percent(cell.rowShare)} · ${cell.column} 전체의 ${percent(cell.columnShare)}`,
        }}
      />
    </div>
  );
}
