import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const DAYS = ["11 금", "12 토", "13 일", "14 월"];
const TIMES = ["10:00", "11:00", "13:00", "14:00", "15:00", "16:00"];
// Slots are 52×9 in a 3-column grid from (8, 44), 54px and 11px apart.
const slotX = (index: number) => 8 + (index % 3) * 54;
const slotY = (index: number) => 44 + Math.floor(index / 3) * 11;
const SLOT =
  "absolute grid h-[9px] w-[52px] place-items-center rounded-[2px] border text-[5px] tabular-nums";
const CHIP =
  "absolute top-[26px] grid h-[9px] w-[38px] place-items-center rounded-[2px] border text-[5px]";

function Grid({ taken, current, motion }: { taken: number[]; current?: number; motion: string }) {
  return (
    <div className={`thumb-anim ${motion}`}>
      {TIMES.map((time, index) => (
        <span
          key={time}
          className={`${SLOT} ${
            index === current
              ? "border-dashed border-slate-400 text-slate-500"
              : taken.includes(index)
                ? "border-slate-100 text-slate-300 line-through"
                : "border-slate-300"
          }`}
          style={{ left: slotX(index), top: slotY(index) }}
        >
          {index === current ? `${time} · 지금` : time}
        </span>
      ))}
    </div>
  );
}

/**
 * Same flow as RescheduleDemo: the 12월 11일 (금) 15:00 booking stays shown while 12 토 and
 * 11:00 are picked; the change line adds 주말 요금 +3,000원 before the button, and only the
 * button moves the booking. Base frame: 11:00 on Saturday picked, not yet confirmed.
 */
export function RescheduleThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-resched absolute inset-0">
        <span className="absolute top-[4px] left-[8px] h-[12px] w-[160px] rounded-[3px] bg-slate-50" />
        <p className="absolute top-[4px] left-[12px] text-[4.5px] leading-[12px] text-slate-500">
          성수 헤어 · 커트 · 지수
        </p>
        <p className="thumb-anim thumb-resched-was absolute top-[4px] right-[12px] text-[5.5px] leading-[12px] font-semibold tabular-nums">
          12월 11일 (금) 15:00
        </p>
        <p className="thumb-anim thumb-resched-now absolute top-[4px] right-[12px] text-[5.5px] leading-[12px] font-semibold tabular-nums opacity-0">
          12월 12일 (토) 11:00
        </p>

        <p className="absolute top-[19px] left-[8px] text-[4.5px] text-slate-500">날짜</p>
        {DAYS.map((day, index) => (
          <span key={day} className={`${CHIP} border-slate-300`} style={{ left: 8 + index * 40 }}>
            {day}
          </span>
        ))}
        <span
          className={`thumb-anim thumb-resched-fri ${CHIP} border-slate-900 bg-slate-900 text-white opacity-0`}
          style={{ left: 8 }}
        >
          11 금
        </span>
        <span
          className={`thumb-anim thumb-resched-sat ${CHIP} border-slate-900 bg-slate-900 text-white`}
          style={{ left: 48 }}
        >
          12 토
        </span>

        <p className="absolute top-[37px] left-[8px] text-[4.5px] text-slate-500">시간</p>
        <Grid taken={[2, 5]} current={4} motion="thumb-resched-fri opacity-0" />
        <Grid taken={[0, 3, 4]} motion="thumb-resched-sat" />
        <span
          className={`thumb-anim thumb-resched-pick ${SLOT} border-blue-600 bg-blue-50 font-semibold text-blue-700`}
          style={{ left: slotX(1), top: slotY(1) }}
        >
          11:00
        </span>
        <span
          className={`thumb-anim thumb-resched-moved ${SLOT} border-dashed border-slate-400 bg-white text-slate-500 opacity-0`}
          style={{ left: slotX(1), top: slotY(1) }}
        >
          11:00 · 지금
        </span>

        <p className="thumb-anim thumb-resched-idle absolute top-[68px] left-[8px] w-[160px] text-[5px] leading-[6.5px] text-slate-700 opacity-0">
          새 시간을 고르세요. 바꾸기 전까지 지금 예약은 그대로예요
        </p>
        <p className="thumb-anim thumb-resched-pick absolute top-[68px] left-[8px] w-[160px] text-[5px] leading-[6.5px] text-slate-700">
          12월 11일 (금) 15:00 → 12월 12일 (토) 11:00 · 주말 요금 +3,000원
        </p>
        <p className="thumb-anim thumb-resched-moved absolute top-[68px] left-[8px] w-[160px] text-[5px] leading-[6.5px] text-slate-700 opacity-0">
          예약을 12월 12일 (토) 11:00으로 옮겼어요
        </p>

        <span className="thumb-anim thumb-resched-off absolute top-[88px] left-[8px] grid h-[12px] w-[160px] place-items-center rounded-[3px] bg-slate-200 text-[5.5px] font-semibold text-slate-500 opacity-0">
          새 시간을 고르세요
        </span>
        <span className="thumb-anim thumb-resched-pick absolute top-[88px] left-[8px] grid h-[12px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[5.5px] font-semibold text-white">
          12월 12일 (토) 11:00으로 변경
        </span>

        <ThumbCursor motion="thumb-resched-cursor" />
      </div>
    </ThumbStage>
  );
}
