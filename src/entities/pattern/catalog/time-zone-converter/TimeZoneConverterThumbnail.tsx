import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// [motion, 서울, 뉴욕 time, 뉴욕 date, 런던 time, 런던 date]
const STATES = [
  [
    "thumb-tz-s0",
    "10:00",
    "20:00",
    "12월 14일 (월) · 전날 · 업무 시간 밖",
    "01:00",
    "12월 15일 (화) · 업무 시간 밖",
  ],
  [
    "thumb-tz-s1 opacity-0",
    "17:00",
    "03:00",
    "12월 15일 (화) · 업무 시간 밖",
    "08:00",
    "12월 15일 (화) · 업무 시간 밖",
  ],
  ["thumb-tz-s2 opacity-0", "23:00", "09:00", "12월 15일 (화)", "14:00", "12월 15일 (화)"],
];
const TIME = "absolute right-[12px] text-[7px] leading-none font-semibold tabular-nums";
const DATE = "absolute right-[12px] text-[4.5px] leading-none text-slate-500";

/**
 * Same flow as TimeZoneConverterDemo: dragging 서울 from 10:00 through 17:00 to 23:00 moves
 * 뉴욕 from the previous day's 20:00 to 09:00 and 런던 from 01:00 to 14:00, and the 전날 and
 * 업무 시간 밖 notes drop away once both are in working hours. Base frame: 서울 10:00.
 */
export function TimeZoneConverterThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-tz absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          디자인 리뷰 시간 정하기
        </p>
        <p className="absolute top-[13px] left-[8px] text-[4.5px] text-slate-500">날짜 (서울)</p>
        <span className="absolute top-[19px] left-[8px] rounded-[2px] border border-slate-300 px-[3px] py-[1.5px] text-[5px] tabular-nums">
          2026. 12. 15.
        </span>
        <span className="absolute top-[34px] left-[10px] h-[2px] w-[156px] rounded-full bg-slate-200" />
        <span
          className="thumb-anim thumb-tz-thumb absolute top-[31.5px] left-[73.4px] size-[7px] rounded-full bg-slate-900"
          style={{ transform: "translateX(0px)" }}
        />

        <span className="absolute top-[42px] left-[8px] h-[44px] w-[160px] rounded-[3px] border border-slate-200" />
        <span className="absolute top-[64px] left-[8px] h-px w-[160px] bg-slate-100" />
        <p className="absolute top-[49px] left-[12px] text-[5.5px] font-medium">
          뉴욕 <span className="text-[4.5px] font-normal text-slate-500">14시간 늦음</span>
        </p>
        <p className="absolute top-[71px] left-[12px] text-[5.5px] font-medium">
          런던 <span className="text-[4.5px] font-normal text-slate-500">9시간 늦음</span>
        </p>

        {STATES.map(([motion, seoul, nyTime, nyDate, ldTime, ldDate]) => (
          <div key={seoul} className={`thumb-anim ${motion}`}>
            <p className="absolute top-[18px] left-[60px] text-[9px] leading-none font-semibold tabular-nums">
              서울 {seoul}
            </p>
            <p className={`${TIME} top-[46px]`}>{nyTime}</p>
            <p className={`${DATE} top-[55px] ${nyDate!.includes("밖") ? "text-amber-700" : ""}`}>
              {nyDate}
            </p>
            <p className={`${TIME} top-[68px]`}>{ldTime}</p>
            <p className={`${DATE} top-[77px] ${ldDate!.includes("밖") ? "text-amber-700" : ""}`}>
              {ldDate}
            </p>
          </div>
        ))}

        <ThumbCursor motion="thumb-tz-cursor" />
      </div>
    </ThumbStage>
  );
}
