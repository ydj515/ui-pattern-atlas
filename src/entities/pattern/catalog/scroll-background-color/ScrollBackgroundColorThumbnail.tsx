import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const DRINKS = [
  ["벚꽃 라테", "6,500원 · 봄 한정", "bg-rose-300"],
  ["자몽 에이드", "6,000원 · 여름 한정", "bg-orange-300"],
  ["밤 라테", "6,800원 · 가을 한정", "bg-amber-700"],
  ["유자차", "5,500원 · 겨울 한정", "bg-yellow-300"],
];

/** Colour layers over the 벚꽃 라테 pink; at rest the menu shows 자몽 에이드 on its orange. */
const LAYERS = [
  ["bg-orange-100", "thumb-sbgc-l1", 1],
  ["bg-stone-200", "thumb-sbgc-l2", 0],
  ["bg-sky-100", "thumb-sbgc-l3", 0],
] as const;

/** Same menu as ScrollBackgroundColorDemo: each swipe blends the background into the next season. */
export function ScrollBackgroundColorThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-scroll-background-color contents">
        <div className="absolute top-[4px] left-[24px] h-[104px] w-[128px] overflow-hidden rounded-lg border border-slate-200 bg-rose-100">
          {LAYERS.map(([tone, motion, opacity]) => (
            <span
              key={motion}
              className={`thumb-anim ${motion} absolute inset-0 ${tone}`}
              style={{ opacity }}
            />
          ))}
          <div
            className="thumb-anim thumb-sbgc-content absolute inset-x-0 top-0"
            style={{ transform: "translateY(-104px)" }}
          >
            {DRINKS.map(([name, price, drink]) => (
              <div
                key={name}
                className="grid h-[104px] content-center justify-items-center gap-[6px]"
              >
                <span className="relative h-[34px] w-[24px] overflow-hidden rounded-t-[2px] rounded-b-[8px] border border-slate-900/70 bg-white/60">
                  <span className={`absolute inset-x-0 bottom-0 h-3/4 ${drink}`} />
                </span>
                <span className="text-center">
                  <b className="block text-[9px] leading-[12px]">{name}</b>
                  <span className="block text-[6px] leading-[8px] font-semibold whitespace-nowrap">
                    {price}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
        <ThumbCursor motion="thumb-sbgc-cursor" />
      </div>
    </ThumbStage>
  );
}
