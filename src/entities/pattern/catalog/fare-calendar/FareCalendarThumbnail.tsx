import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
const FARES = [9.2, 7.9, 7.6, 9.8, 12.8, 8.4, 11.2, 8.8, 6.9, 7.4, 9.6, 13.5, 10.2, 12.0];
// Columns are 22px apart from x 11; rows run y 30–52 and 54–76.
const cellX = (index: number) => 11 + (index % 7) * 22;
const cellY = (index: number) => 30 + Math.floor(index / 7) * 24;
const LOWEST = FARES.indexOf(Math.min(...FARES));
const SATURDAY = 5;

/**
 * Same flow as FareCalendarDemo: compare Friday's 12.8만 with Saturday's 8.4만 before
 * pressing, then pick Saturday; the summary shows the date and fare. Base frame: Saturday picked.
 */
export function FareCalendarThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-fare absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          김포 → 김해 · 성인 1명
        </p>
        <p className="absolute top-[13px] right-[8px] left-[8px] flex justify-between text-[5px] text-slate-500">
          <span>‹</span>
          <span className="tabular-nums">12.07 – 12.20</span>
          <span>›</span>
        </p>
        {WEEKDAYS.map((weekday, index) => (
          <span
            key={weekday}
            className={`absolute top-[22px] w-[20px] text-center text-[5px] ${index === 5 ? "text-blue-600" : index === 6 ? "text-rose-600" : "text-slate-500"}`}
            style={{ left: cellX(index) }}
          >
            {weekday}
          </span>
        ))}
        {FARES.map((fare, index) => (
          <span
            key={index}
            className="absolute flex h-[22px] w-[20px] flex-col items-center justify-center rounded-[2px] border border-slate-200"
            style={{ left: cellX(index), top: cellY(index) }}
          >
            <span className="text-[6px] leading-[8px] font-medium tabular-nums">{7 + index}</span>
            <span
              className={`text-[4.5px] leading-[6px] tabular-nums ${index === LOWEST ? "font-semibold text-emerald-700" : "text-slate-500"}`}
            >
              {fare.toFixed(1)}만
            </span>
            {index === LOWEST && (
              <span className="absolute -top-[3px] rounded-[1px] bg-emerald-600 px-[1.5px] text-[3.5px] leading-[5px] text-white">
                최저
              </span>
            )}
          </span>
        ))}
        <span
          className="thumb-anim thumb-fare-hfri absolute h-[22px] w-[20px] rounded-[2px] border border-slate-500 opacity-0"
          style={{ left: cellX(4), top: cellY(4) }}
        />
        <span
          className="thumb-anim thumb-fare-hsat absolute h-[22px] w-[20px] rounded-[2px] border border-slate-500 opacity-0"
          style={{ left: cellX(SATURDAY), top: cellY(SATURDAY) }}
        />
        <span
          className="thumb-anim thumb-fare-sel absolute flex h-[22px] w-[20px] flex-col items-center justify-center rounded-[2px] bg-slate-900 text-white"
          style={{ left: cellX(SATURDAY), top: cellY(SATURDAY) }}
        >
          <span className="text-[6px] leading-[8px] font-medium">12</span>
          <span className="text-[4.5px] leading-[6px]">8.4만</span>
        </span>

        <div className="absolute top-[84px] right-[8px] left-[8px] border-t border-slate-100 pt-[5px] text-[6px] text-slate-700">
          <span className="thumb-anim thumb-fare-s0 absolute text-slate-500 opacity-0">
            출발일을 고르세요
          </span>
          <span className="thumb-anim thumb-fare-s1 absolute">
            12월 12일 (토) 출발 · <b className="font-semibold text-slate-900">84,000원</b>
          </span>
        </div>

        <ThumbCursor motion="thumb-fare-cursor" />
      </div>
    </ThumbStage>
  );
}
