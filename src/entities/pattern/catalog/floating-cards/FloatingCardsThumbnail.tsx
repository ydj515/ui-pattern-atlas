import { ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Same classes as FloatingCardsDemo; x and y are card centres in stage px.
const CARDS = [
  {
    name: "성수 가죽 공방",
    when: "토 오후 2시",
    tone: "from-amber-200 to-orange-400",
    depth: 2,
    x: 42,
    y: 17,
  },
  {
    name: "망원 도자기",
    when: "일 오전 11시",
    tone: "from-stone-200 to-stone-400",
    depth: 1,
    x: 138,
    y: 16,
  },
  {
    name: "연남 드로잉",
    when: "토 오전 10시",
    tone: "from-sky-200 to-sky-400",
    depth: 0,
    x: 92,
    y: 8,
  },
  {
    name: "서촌 꽃꽂이",
    when: "일 오후 3시",
    tone: "from-rose-200 to-pink-400",
    depth: 1,
    x: 36,
    y: 92,
  },
  {
    name: "한남 향수 만들기",
    when: "토 오후 5시",
    tone: "from-violet-200 to-indigo-400",
    depth: 2,
    x: 116,
    y: 84,
  },
  {
    name: "익선 한지 공예",
    when: "일 오후 1시",
    tone: "from-lime-200 to-emerald-400",
    depth: 0,
    x: 74,
    y: 104,
  },
] as const;

const DEPTHS = [
  { scale: 0.72, opacity: 0.6, motion: "thumb-fcard-far" },
  { scale: 0.86, opacity: 0.85, motion: "thumb-fcard-mid" },
  { scale: 1, opacity: 1, motion: "thumb-fcard-near" },
] as const;

/**
 * Same hero as FloatingCardsDemo: 이번 주말엔 동네 공방에서 stays still while the class cards
 * drift around it, the far ones smaller, fainter and slower. Base frame is every card at rest.
 */
export function FloatingCardsThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-floating-cards contents">
        <span className="absolute inset-0 bg-slate-50" />
        {CARDS.map((card) => {
          const depth = DEPTHS[card.depth];
          return (
            <div
              key={card.name}
              className="absolute"
              style={{
                left: card.x,
                top: card.y,
                zIndex: card.depth,
                transform: `translate(-50%, -50%) scale(${depth.scale})`,
                opacity: depth.opacity,
              }}
            >
              <div
                className={`thumb-anim ${depth.motion} flex h-[18px] w-[64px] items-center gap-[3px] rounded-[4px] border border-slate-200 bg-white px-[3px] shadow-sm`}
              >
                <span
                  className={`size-[11px] shrink-0 rounded-[2px] bg-linear-to-br ${card.tone}`}
                />
                <span className="min-w-0 leading-[1.15]">
                  <span className="block text-[5.5px] font-semibold whitespace-nowrap">
                    {card.name}
                  </span>
                  <span className="block text-[4.5px] whitespace-nowrap text-slate-500">
                    {card.when}
                  </span>
                </span>
              </div>
            </div>
          );
        })}
        <div className="absolute top-[34px] right-0 left-0 z-10 text-center">
          <p className="text-[11px] leading-[14px] font-bold">
            이번 주말엔
            <br />
            동네 공방에서
          </p>
          <p className="mt-[3px] text-[6px] text-slate-600">서울 원데이 클래스 120곳</p>
        </div>
        <span className="absolute right-[4px] bottom-[4px] z-20 rounded-full border border-slate-300 bg-white px-[4px] py-[1px] text-[5px] whitespace-nowrap text-slate-700">
          움직임 멈추기
        </span>
      </div>
    </ThumbStage>
  );
}
