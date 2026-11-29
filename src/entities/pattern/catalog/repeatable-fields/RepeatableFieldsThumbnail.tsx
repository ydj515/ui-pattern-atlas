import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const INPUT =
  "absolute top-0 flex h-[12px] items-center rounded-[2px] border border-slate-300 bg-white px-[4px] text-[6px] leading-none";
const NAME = `${INPUT} left-0 w-[106px]`;
const QUANTITY = `${INPUT} left-[110px] w-[24px] tabular-nums`;
const REMOVE =
  "absolute top-0 left-[138px] flex h-[12px] w-[22px] items-center justify-center text-[5.5px] text-slate-500";

/**
 * Same flow as RepeatableFieldsDemo: 품목 추가 adds a third row with focus in 품명, 노트 is
 * typed, then 볼펜 is removed; the 노트 row moves up and keeps focus, and the totals follow
 * (12 → 13 → 3). Rows are 15px apart from top 24. The base frame is the final two rows.
 */
export function RepeatableFieldsThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-rep absolute inset-0">
        <p className="absolute top-[4px] left-[8px] text-[7.5px] font-semibold">견적서</p>
        <p className="absolute top-[16px] left-[9px] text-[5px] font-medium text-slate-500">품명</p>
        <p className="absolute top-[16px] left-[120px] text-[5px] font-medium text-slate-500">
          수량
        </p>

        <div className="absolute top-[24px] left-[8px] h-[12px] w-[160px]">
          <span className={NAME}>A4 복사용지</span>
          <span className={QUANTITY}>2</span>
          <span className={REMOVE}>삭제</span>
        </div>
        <div className="thumb-anim thumb-rep-row2 absolute top-[39px] left-[8px] h-[12px] w-[160px] opacity-0">
          <span className={NAME}>볼펜</span>
          <span className={QUANTITY}>10</span>
          <span className={REMOVE}>삭제</span>
        </div>
        {/* Added row: drawn where it ends up (second), shifted 15px down while 볼펜 is there. */}
        <div className="thumb-anim thumb-rep-row3 absolute top-[39px] left-[8px] h-[12px] w-[160px]">
          <span className={NAME}>
            <span className="thumb-anim thumb-rep-ring absolute -inset-[1px] rounded-[2px] border border-blue-600 ring-2 ring-blue-600/30" />
            <span className="thumb-anim thumb-rep-placeholder absolute left-[4px] text-slate-400 opacity-0">
              예: 노트
            </span>
            <span className="thumb-anim thumb-rep-typed1 absolute left-[4px] opacity-0">노</span>
            <span className="thumb-anim thumb-rep-typed2 absolute left-[4px]">노트</span>
          </span>
          <span className={QUANTITY}>1</span>
          <span className={REMOVE}>삭제</span>
        </div>

        <span className="thumb-anim thumb-rep-add absolute top-[54px] left-[8px] flex h-[12px] w-[160px] items-center justify-center rounded-[3px] border border-dashed border-slate-300 text-[6px] text-slate-700">
          + 품목 추가
        </span>

        <div className="absolute top-[96px] right-[8px] left-[8px] border-t border-slate-100 pt-[3px] text-[6px] text-slate-600">
          <span className="thumb-anim thumb-rep-total12 absolute opacity-0">
            품목 2개 · 총 수량 12
          </span>
          <span className="thumb-anim thumb-rep-total13 absolute opacity-0">
            품목 3개 · 총 수량 13
          </span>
          <span className="thumb-anim thumb-rep-total3 absolute">품목 2개 · 총 수량 3</span>
        </div>

        <ThumbCursor motion="thumb-rep-cursor" />
      </div>
    </ThumbStage>
  );
}
