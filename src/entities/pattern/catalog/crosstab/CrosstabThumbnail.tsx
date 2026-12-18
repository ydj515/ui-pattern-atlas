import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same table as CrosstabDemo: 2026 sales per branch and quarter, in 만 원.
const BRANCHES = ["연남", "망원", "합정", "성수", "여의도", "잠실"];
const QUARTERS = ["1분기", "2분기", "3분기", "4분기"];
const SALES = [
  [3120, 3480, 3860, 4240],
  [2140, 2380, 2610, 2520],
  [2860, 2940, 3050, 3320],
  [4280, 4710, 5130, 5620],
  [3640, 3520, 3410, 3780],
  [4020, 4360, 4190, 4880],
];
const sum = (numbers: readonly number[]) => numbers.reduce((total, value) => total + value, 0);
const ROW_TOTALS = SALES.map(sum);
const COLUMN_TOTALS = QUARTERS.map((_, column) => sum(SALES.map((row) => row[column]!)));
const GRAND = sum(ROW_TOTALS);
const amount = (value: number) => value.toLocaleString("ko-KR");
const percent = (share: number) => `${Math.round(share * 100)}%`;
const GRID = { gridTemplateColumns: "22px 27px 27px 27px 27px 30px" };

/** 성수 × 3분기 is the crossing the pointer lands on. */
function Screen({ step }: { readonly step: 0 | 1 | 2 }) {
  const share = step === 2;
  const crossed = step === 1;
  const show = (value: number, column: number) =>
    share ? percent(value / COLUMN_TOTALS[column]!) : amount(value);
  return (
    <div className="absolute inset-x-[7px] top-[4px] text-[5.5px] tabular-nums">
      <div className="flex h-[11px] rounded-[3px] bg-slate-100 p-[1px] text-slate-600">
        {["금액", "지점 합계 대비", "분기 합계 대비"].map((label, index) => (
          <span
            key={label}
            className={`grid flex-1 place-items-center rounded-[2px] whitespace-nowrap ${(share ? 2 : 0) === index ? "bg-white font-medium text-slate-900 shadow-sm" : ""}`}
          >
            {label}
          </span>
        ))}
      </div>
      <p className="mt-[3px] h-[8px] font-medium whitespace-nowrap">
        2026년 지점별 분기 매출(단위: 만 원)
      </p>
      <div
        style={GRID}
        className="grid h-[8px] border-b border-slate-200 text-right text-slate-500"
      >
        <span className="text-left">지점</span>
        {QUARTERS.map((quarter, column) => (
          <span
            key={quarter}
            className={`pr-[2px] ${crossed && column === 2 ? "bg-sky-100 text-sky-900" : ""}`}
          >
            {quarter}
          </span>
        ))}
        <span className="font-semibold text-slate-700">합계</span>
      </div>
      {BRANCHES.map((branch, row) => (
        <div
          key={branch}
          style={GRID}
          className="grid h-[8px] border-b border-slate-100 text-right leading-[8px]"
        >
          <span
            className={`text-left font-medium ${crossed && row === 3 ? "bg-sky-100 text-sky-900" : ""}`}
          >
            {branch}
          </span>
          {SALES[row]!.map((value, column) => (
            <span
              key={QUARTERS[column]}
              className={`pr-[2px] ${
                crossed && row === 3 && column === 2
                  ? "bg-sky-200 font-semibold text-sky-950"
                  : crossed && (row === 3 || column === 2)
                    ? "bg-sky-50"
                    : "text-slate-700"
              }`}
            >
              {show(value, column)}
            </span>
          ))}
          <span className={`font-medium ${crossed && row === 3 ? "bg-sky-50" : ""}`}>
            {share ? percent(ROW_TOTALS[row]! / GRAND) : amount(ROW_TOTALS[row]!)}
          </span>
        </div>
      ))}
      <div style={GRID} className="grid h-[9px] border-t border-slate-300 text-right font-medium">
        <span className="text-left font-semibold">합계</span>
        {COLUMN_TOTALS.map((total, column) => (
          <span
            key={QUARTERS[column]}
            className={`pr-[2px] ${crossed && column === 2 ? "bg-sky-50" : ""}`}
          >
            {share ? "100%" : amount(total)}
          </span>
        ))}
        <span className="font-semibold">{share ? "100%" : amount(GRAND)}</span>
      </div>
      <p className="mt-[3px] text-[5px] leading-[7px] whitespace-nowrap text-slate-600">
        {crossed ? (
          <>
            성수 3분기 5,130만 원 · 성수 연간의 26%
            <br />· 3분기 전체의 23%
          </>
        ) : (
          `6개 지점 · 4개 분기 합계 ${amount(GRAND)}만 원`
        )}
      </p>
    </div>
  );
}

/**
 * Same flow as CrosstabDemo: point at 성수 × 3분기 to tint its row and column and read the
 * crossing, then switch to 분기 합계 대비 to read every cell as a share of its quarter.
 */
export function CrosstabThumbnail() {
  return (
    <ThumbnailSequence
      rest={1}
      frames={[
        { screen: <Screen step={0} />, target: [96, 60] },
        { screen: <Screen step={1} />, target: [143, 8] },
        { screen: <Screen step={2} />, target: [30, 8] },
      ]}
    />
  );
}
