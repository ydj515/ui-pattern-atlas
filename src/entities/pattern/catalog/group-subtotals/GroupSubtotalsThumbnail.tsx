import type { ReactNode } from "react";

import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same areas as GroupSubtotalsDemo: 2026 sales per branch, in 만 원 (상반기, 하반기).
type Branch = readonly [string, number, number];

const GROUPS: readonly { readonly label: string; readonly rows: readonly Branch[] }[] = [
  {
    label: "강북",
    rows: [
      ["연남", 6600, 8100],
      ["망원", 4520, 5130],
      ["합정", 5800, 6370],
      ["성수", 8990, 10750],
    ],
  },
  {
    label: "강남",
    rows: [
      ["여의도", 7160, 7190],
      ["잠실", 8380, 9070],
    ],
  },
];
const amount = (value: number) => value.toLocaleString("ko-KR");
const totals = (rows: readonly Branch[]) => {
  const first = rows.reduce((total, row) => total + row[1], 0);
  const second = rows.reduce((total, row) => total + row[2], 0);
  return [first, second, first + second];
};
const GRID = { gridTemplateColumns: "54px 34px 34px 36px" };

function Row({
  name,
  values,
  className = "",
}: {
  readonly name: ReactNode;
  readonly values: readonly number[];
  readonly className?: string;
}) {
  return (
    <div style={GRID} className={`grid h-[8px] items-center text-right ${className}`}>
      <span className="text-left">{name}</span>
      {values.map((value, index) => (
        <span key={index}>{amount(value)}</span>
      ))}
    </div>
  );
}

/** step 0: all open · 1: 강북 folded to its subtotal · 2: every area folded. */
function Screen({ step }: { readonly step: 0 | 1 | 2 }) {
  const folded = (index: number) => step === 2 || (step === 1 && index === 0);
  return (
    <div className="absolute inset-x-[8px] top-[4px] text-[5.5px] tabular-nums">
      <div className="flex h-[11px] items-center justify-between">
        <span className="font-medium whitespace-nowrap">2026년 권역별 매출(단위: 만 원)</span>
        <span className="rounded-[2px] border border-slate-200 px-[3px] leading-[8px] whitespace-nowrap">
          {step === 2 ? "모두 펼치기" : "모두 접기"}
        </span>
      </div>
      <div
        style={GRID}
        className="mt-[2px] grid h-[8px] items-center border-b border-slate-200 text-right text-slate-500"
      >
        <span className="text-left">지점</span>
        <span>상반기</span>
        <span>하반기</span>
        <span>연간</span>
      </div>
      {GROUPS.map((group, index) => (
        <div key={group.label}>
          {folded(index)
            ? null
            : group.rows.map(([name, first, second]) => (
                <Row
                  key={name}
                  name={<span className="pl-[8px]">{name}</span>}
                  values={[first, second, first + second]}
                  className="border-b border-slate-100 text-slate-700"
                />
              ))}
          <Row
            name={
              <span className="flex items-center gap-[1px] whitespace-nowrap">
                <span
                  className={`inline-block w-[7px] text-center text-slate-500 ${folded(index) ? "" : "rotate-90"}`}
                >
                  ›
                </span>
                {group.label} 소계{" "}
                <span className="font-normal text-slate-500">{group.rows.length}곳</span>
              </span>
            }
            values={totals(group.rows)}
            className="border-b border-slate-200 bg-slate-50 font-medium"
          />
        </div>
      ))}
      <Row
        name="전체 합계"
        values={totals(GROUPS.flatMap((group) => group.rows))}
        className="border-t border-slate-300 font-semibold"
      />
    </div>
  );
}

/**
 * Same flow as GroupSubtotalsDemo: fold 강북 to its 소계 row, then 모두 접기 leaves only the
 * area subtotals and the grand total; 모두 펼치기 opens everything again.
 */
export function GroupSubtotalsThumbnail() {
  return (
    <ThumbnailSequence
      rest={1}
      frames={[
        { screen: <Screen step={0} />, target: [13, 59] },
        { screen: <Screen step={1} />, target: [152, 7] },
        { screen: <Screen step={2} />, target: [150, 7] },
      ]}
    />
  );
}
