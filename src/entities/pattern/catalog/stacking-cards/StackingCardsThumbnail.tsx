import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const CARDS = [
  ["회비 자동으로 모으기", "이번 달 4명 · 120,000원", "bg-sky-100"],
  ["쓴 돈 바로 공유", "성수 저녁 모임 −86,000원", "bg-amber-100"],
  ["남은 돈 똑같이 나누기", "1인당 8,500원", "bg-emerald-100"],
  ["링크로 멤버 초대", "새 멤버 2명 참여", "bg-rose-100"],
];

/** At rest each card shows its stacked frame: the ones underneath are smaller and shaded. */
const RESTING_SCALE = [0.85, 0.9, 0.95, 1];

/** Same cards as StackingCardsDemo: each swipe slides the next 모임통장 card up over the pinned one. */
export function StackingCardsThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-stacking-cards contents">
        <div className="absolute top-[4px] left-[24px] h-[104px] w-[128px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          {CARDS.map(([title, figure, tone], index) => (
            <div
              key={title}
              className={`thumb-anim thumb-scstk-c${index} absolute left-[8px] h-[64px] w-[112px] origin-top overflow-hidden rounded-[8px] shadow-sm ${tone}`}
              style={{ top: 6 + index * 4, transform: `scale(${RESTING_SCALE[index]})` }}
            >
              <div className="flex h-full flex-col justify-between p-[6px]">
                <p className="text-[7px] leading-[9px] font-semibold">{title}</p>
                <p className="rounded-[4px] bg-white/80 px-[4px] py-[2px] text-[5.5px] leading-[7px] font-semibold whitespace-nowrap">
                  {figure}
                </p>
              </div>
              {index < CARDS.length - 1 ? (
                <span
                  className={`thumb-anim thumb-scstk-s${index} absolute inset-0 bg-slate-900`}
                  style={{ opacity: 0.25 }}
                />
              ) : null}
            </div>
          ))}
        </div>
        <ThumbCursor motion="thumb-scstk-cursor" />
      </div>
    </ThumbStage>
  );
}
