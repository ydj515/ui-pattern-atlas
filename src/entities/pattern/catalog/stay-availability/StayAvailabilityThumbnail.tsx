import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const WEEKDAYS = ["월", "화", "수", "목", "금", "토", "일"];
const DAYS = Array.from({ length: 14 }, (_, index) => 7 + index);
const SOLD_OUT = [12, 19];
// Columns 22px apart from x 11; rows y 22–44 and 46–68.
const cellX = (index: number) => 11 + (index % 7) * 22;
const cellY = (index: number) => 22 + Math.floor(index / 7) * 24;
const FRIDAY = 4;
const SATURDAY = 5;

function Picked({ index, label, motion }: { index: number; label: string; motion: string }) {
  return (
    <span
      className={`thumb-anim ${motion} absolute flex h-[22px] w-[20px] flex-col items-center justify-center rounded-[2px] bg-slate-900 text-white`}
      style={{ left: cellX(index), top: cellY(index) }}
    >
      <span className="text-[6px] leading-[8px] font-medium">{DAYS[index]}</span>
      <span className="text-[3.8px] leading-[5px]">{label}</span>
    </span>
  );
}

/**
 * Same flow as StayAvailabilityDemo: check in on Friday the 11th, and because Saturday night
 * is sold out only Saturday stays open as a check-out; picking it gives a one-night stay.
 * Base frame: the 11th–12th stay.
 */
export function StayAvailabilityThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-stay absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          성수 스테이 · 2명
        </p>
        {WEEKDAYS.map((weekday, index) => (
          <span
            key={weekday}
            className={`absolute top-[14px] w-[20px] text-center text-[5px] ${index === 5 ? "text-blue-600" : index === 6 ? "text-rose-600" : "text-slate-500"}`}
            style={{ left: cellX(index) }}
          >
            {weekday}
          </span>
        ))}
        {DAYS.map((day, index) => (
          <span
            key={day}
            className="absolute flex h-[22px] w-[20px] flex-col items-center justify-center rounded-[2px] border border-slate-200"
            style={{ left: cellX(index), top: cellY(index) }}
          >
            <span className="text-[6px] leading-[8px] font-medium tabular-nums">{day}</span>
            <span className="text-[4px] leading-[5px] text-slate-500">
              {SOLD_OUT.includes(day) ? "매진" : ""}
            </span>
          </span>
        ))}
        {/* While choosing check-out, every date but Saturday the 12th is disabled. */}
        <span className="thumb-anim thumb-stay-dim opacity-0">
          {DAYS.map((day, index) =>
            index === FRIDAY || index === SATURDAY ? null : (
              <span
                key={day}
                className="absolute h-[22px] w-[20px] rounded-[2px] bg-white/75"
                style={{ left: cellX(index), top: cellY(index) }}
              />
            ),
          )}
        </span>
        <Picked index={FRIDAY} label="체크인" motion="thumb-stay-ci" />
        <Picked index={SATURDAY} label="체크아웃" motion="thumb-stay-co" />

        <div className="absolute top-[76px] right-[8px] left-[8px] flex justify-between border-t border-slate-100 pt-[5px] text-[6px] text-slate-700">
          <span className="relative">
            <span className="thumb-anim thumb-stay-s0 absolute whitespace-nowrap opacity-0">
              체크인 날짜를 고르세요
            </span>
            <span className="thumb-anim thumb-stay-s1 absolute whitespace-nowrap opacity-0">
              체크아웃은 12일 (토)까지 가능해요
            </span>
            <span className="thumb-anim thumb-stay-s2 absolute whitespace-nowrap">
              12월 11일 (금) – 12일 (토) · 1박
            </span>
          </span>
          <span className="text-[5px] text-slate-500">다시 고르기</span>
        </div>

        <ThumbCursor motion="thumb-stay-cursor" />
      </div>
    </ThumbStage>
  );
}
