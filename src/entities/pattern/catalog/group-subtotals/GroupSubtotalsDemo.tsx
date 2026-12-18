import { GroupSubtotals } from "@/shared/ui/patterns/group-subtotals/GroupSubtotals";

interface Branch {
  readonly name: string;
  /** 2026 sales, in 만 원. */
  readonly firstHalf: number;
  readonly secondHalf: number;
}

const GROUPS = [
  {
    id: "north",
    label: "강북",
    rows: [
      { name: "연남", firstHalf: 6600, secondHalf: 8100 },
      { name: "망원", firstHalf: 4520, secondHalf: 5130 },
      { name: "합정", firstHalf: 5800, secondHalf: 6370 },
      { name: "성수", firstHalf: 8990, secondHalf: 10750 },
    ],
  },
  {
    id: "south",
    label: "강남",
    rows: [
      { name: "여의도", firstHalf: 7160, secondHalf: 7190 },
      { name: "잠실", firstHalf: 8380, secondHalf: 9070 },
    ],
  },
] as const;

export function GroupSubtotalsDemo() {
  return (
    <div className="w-full max-w-sm">
      <GroupSubtotals<Branch>
        caption="2026년 권역별 매출(단위: 만 원)"
        rowHeader="지점"
        rowName={(branch) => branch.name}
        groups={GROUPS}
        columns={[
          { label: "상반기", value: (branch) => branch.firstHalf },
          { label: "하반기", value: (branch) => branch.secondHalf },
          { label: "연간", value: (branch) => branch.firstHalf + branch.secondHalf },
        ]}
        formatValue={(value) => value.toLocaleString("ko-KR")}
        labels={{
          subtotal: (group) => `${group.label} 소계`,
          count: (size) => `${size}곳`,
          total: "전체 합계",
          collapseAll: "모두 접기",
          expandAll: "모두 펼치기",
        }}
      />
    </div>
  );
}
