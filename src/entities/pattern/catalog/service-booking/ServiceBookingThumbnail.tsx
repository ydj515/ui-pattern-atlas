import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const SLOTS = ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"];
// Time slots are 38×10 in a 4-column grid from (8, 53), 41px and 12px apart.
const slotX = (index: number) => 8 + (index % 4) * 41;
const slotY = (index: number) => 53 + Math.floor(index / 4) * 12;
const CHIP = "absolute grid h-[10px] place-items-center rounded-full border text-[5px]";
const SLOT =
  "absolute grid h-[10px] w-[38px] place-items-center rounded-[2px] text-[5.5px] tabular-nums";

function Disabled({ index, motion = "" }: { index: number; motion?: string }) {
  return (
    <span
      className={`thumb-anim ${motion} ${SLOT} border border-slate-100 bg-white text-slate-300`}
      style={{ left: slotX(index), top: slotY(index) }}
    >
      {SLOTS[index]}
    </span>
  );
}

/**
 * Same flow as ServiceBookingDemo: from 커트 30분 · 지수 · 14:00, switch to 염색 90분. 지수 also
 * does 염색, so she stays; 14:00–15:30 is not free, so the time is released and 16:00 is
 * marked as the next start that fits. Base frame: after the switch.
 */
export function ServiceBookingThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-book absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          성수 헤어 · 12월 12일 (토)
        </p>
        <p className="absolute top-[11px] left-[8px] text-[4.5px] text-slate-500">시술</p>
        <span className={`${CHIP} top-[17px] left-[8px] w-[32px] border-slate-300`}>커트 30분</span>
        <span className={`${CHIP} top-[17px] left-[43px] w-[32px] border-slate-300`}>
          염색 90분
        </span>
        <span className={`${CHIP} top-[17px] left-[78px] w-[34px] border-slate-300`}>펌 120분</span>
        <span
          className={`thumb-anim thumb-book-before ${CHIP} top-[17px] left-[8px] w-[32px] border-slate-900 bg-slate-900 text-white opacity-0`}
        >
          커트 30분
        </span>
        <span
          className={`thumb-anim thumb-book-after ${CHIP} top-[17px] left-[43px] w-[32px] border-slate-900 bg-slate-900 text-white`}
        >
          염색 90분
        </span>

        <p className="absolute top-[30px] left-[8px] text-[4.5px] text-slate-500">담당자</p>
        <span
          className={`${CHIP} top-[35px] left-[8px] w-[20px] border-slate-900 bg-slate-900 text-white`}
        >
          지수
        </span>
        <span className={`${CHIP} top-[35px] left-[31px] w-[20px] border-slate-300`}>민호</span>
        {/* 민호 does not do 염색. */}
        <span
          className={`thumb-anim thumb-book-after ${CHIP} top-[35px] left-[31px] w-[20px] border-slate-100 bg-white text-slate-300`}
        >
          민호
        </span>

        <p className="absolute top-[48px] left-[8px] text-[4.5px] text-slate-500">시작 시간</p>
        {SLOTS.map((slot, index) => (
          <span
            key={slot}
            className={`${SLOT} border border-slate-300`}
            style={{ left: slotX(index), top: slotY(index) }}
          >
            {slot}
          </span>
        ))}
        <Disabled index={4} />
        <Disabled index={5} />
        <Disabled index={2} motion="thumb-book-after" />
        <Disabled index={3} motion="thumb-book-after" />
        <span
          className={`thumb-anim thumb-book-before ${SLOT} bg-slate-900 text-white opacity-0`}
          style={{ left: slotX(2), top: slotY(2) }}
        >
          14:00
        </span>
        <span
          className={`thumb-anim thumb-book-after ${SLOT} border border-blue-500`}
          style={{ left: slotX(6), top: slotY(6) }}
        >
          16:00
          <span className="absolute -top-[4px] rounded-[1px] bg-blue-600 px-[1.5px] text-[3.5px] leading-[5px] text-white">
            다음 가능
          </span>
        </span>

        <p className="thumb-anim thumb-book-after absolute top-[79px] left-[8px] w-[160px] text-[5px] leading-[6.5px] text-amber-700">
          14:00부터 90분이 비어 있지 않아 시간을 풀었어요. 다음 가능 시간은 16:00예요
        </p>
        <span className="thumb-anim thumb-book-before absolute top-[95px] left-[8px] grid h-[13px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[6px] font-semibold text-white opacity-0">
          예약하기 · 커트 · 지수 · 14:00
        </span>
        <span className="thumb-anim thumb-book-after absolute top-[95px] left-[8px] grid h-[13px] w-[160px] place-items-center rounded-[3px] bg-slate-200 text-[6px] font-semibold text-slate-500">
          시간을 고르세요
        </span>

        <ThumbCursor motion="thumb-book-cursor" />
      </div>
    </ThumbStage>
  );
}
