import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Same daily totals as ChartBrushingDemo (one to three orders a day through November).
const DAILY = Array.from({ length: 30 }, (_, index) => {
  const day = index + 1;
  return Array.from({ length: 1 + ((day * 7) % 3) }, (_, nth) => {
    return 30000 + ((day * 13 + nth * 29) % 8) * 12000;
  }).reduce((sum, amount) => sum + amount, 0);
});
const W = 160;
const H = 42;
const TOP = Math.max(...DAILY) * 1.1;
const x = (index: number) => 2 + (index / 29) * (W - 4);
const y = (value: number) => 2 + (1 - value / TOP) * (H - 4);
const path = (from: number, to: number) =>
  DAILY.slice(from, to + 1)
    .map((value, offset) => `${offset ? "L" : "M"}${x(from + offset)},${y(value)}`)
    .join("");

/**
 * Same flow as ChartBrushingDemo: drag across 11월 매출 from the 10th to the 16th; the
 * interval is shaded and the linked list narrows from 60건 to 14건. Base frame is the brushed
 * result.
 */
export function ChartBrushingThumbnail() {
  return (
    <ThumbStage>
      <p className="absolute top-[4px] left-[8px] text-[7px] font-semibold">11월 매출</p>

      <div className="absolute top-[15px] left-[8px] h-[42px] w-[160px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full overflow-visible">
          <path d={`${path(0, 29)}L${x(29)},${H}L${x(0)},${H}Z`} className="fill-blue-500/10" />
          <line x1="0" x2={W} y1={H} y2={H} className="stroke-slate-200" strokeWidth="0.5" />
        </svg>
        <span className="thumb-anim thumb-brush-rect absolute top-0 bottom-0 left-[47.7px] w-[37.7px] origin-left border border-blue-500 bg-blue-500/15" />
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="thumb-anim thumb-brush-before absolute inset-0 size-full overflow-visible opacity-0"
        >
          <path d={path(0, 29)} fill="none" strokeWidth="1.2" className="stroke-blue-600" />
        </svg>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="thumb-anim thumb-brush-after absolute inset-0 size-full overflow-visible"
        >
          <path d={path(0, 29)} fill="none" strokeWidth="1.2" className="stroke-slate-300" />
          <path d={path(9, 15)} fill="none" strokeWidth="1.5" className="stroke-blue-600" />
        </svg>
      </div>
      <p className="absolute top-[58px] right-[8px] left-[8px] flex justify-between text-[5px] text-slate-500">
        <span>1일</span>
        <span>16일</span>
        <span>30일</span>
      </p>

      <div className="absolute top-[67px] right-[8px] left-[8px] h-[8px] text-[5.5px] text-slate-600">
        <span className="thumb-anim thumb-brush-before absolute inset-0 opacity-0">
          시작일 <b className="font-medium text-slate-900">1일</b> · 종료일{" "}
          <b className="font-medium text-slate-900">30일</b>
        </span>
        <span className="thumb-anim thumb-brush-after absolute inset-0">
          시작일 <b className="font-medium text-slate-900">10일</b> · 종료일{" "}
          <b className="font-medium text-slate-900">16일</b>
        </span>
      </div>

      <div className="absolute top-[77px] right-[8px] left-[8px] h-[32px] border-t border-slate-100 pt-[2px] text-[5.5px]">
        <div className="thumb-anim thumb-brush-before absolute inset-x-0 top-[2px] opacity-0">
          <p className="flex justify-between">
            <span className="font-medium">11월 전체</span>
            <span className="text-slate-600">거래 60건 · 4,392,000원</span>
          </p>
          <p className="mt-[2px] flex justify-between text-slate-700">
            <span>11월 1일 · 주문 1001</span>
            <span>90,000원</span>
          </p>
          <p className="mt-[1px] flex justify-between text-slate-700">
            <span>11월 1일 · 주문 1002</span>
            <span>54,000원</span>
          </p>
        </div>
        <div className="thumb-anim thumb-brush-after absolute inset-x-0 top-[2px]">
          <p className="flex justify-between">
            <span className="font-medium">11월 10일 – 16일</span>
            <span className="text-slate-600">거래 14건 · 1,008,000원</span>
          </p>
          <p className="mt-[2px] flex justify-between text-slate-700">
            <span>11월 10일 · 주문 1019</span>
            <span>54,000원</span>
          </p>
          <p className="mt-[1px] flex justify-between text-slate-700">
            <span>11월 10일 · 주문 1020</span>
            <span>114,000원</span>
          </p>
        </div>
      </div>

      <ThumbCursor motion="thumb-brush-cursor" />
    </ThumbStage>
  );
}
