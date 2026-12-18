import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const CHAPTERS = ["받침 놓기", "기둥 끼우기", "갓 씌우기", "불 켜기"];

/** Same scene as ScrollScrubDemo: one slow swipe assembles the 무드 스탠드 step by step. */
export function ScrollScrubThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-scroll-video-scrubbing contents">
        <div className="absolute top-[4px] left-[24px] flex h-[104px] w-[128px] flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-[6px]">
          <svg viewBox="0 0 200 150" aria-hidden="true" className="h-[62px] w-full">
            <path d="M20 141h160" className="stroke-slate-300" strokeWidth="2" />
            <path
              d="M80 62h40l34 72H46Z"
              className="thumb-anim thumb-vscr-light fill-amber-200"
              style={{ opacity: 0.7 }}
            />
            <ellipse
              cx="100"
              cy="134"
              rx="34"
              ry="7"
              className="thumb-anim thumb-vscr-base fill-slate-700"
            />
            <rect
              x="97"
              y="58"
              width="6"
              height="76"
              rx="2"
              className="thumb-anim thumb-vscr-pole fill-slate-500"
            />
            <g className="thumb-anim thumb-vscr-shade" style={{ transformOrigin: "100px 46px" }}>
              <path
                d="M72 62h56l-12-32H84Z"
                className="fill-amber-100 stroke-slate-700"
                strokeWidth="2"
              />
              <circle
                cx="100"
                cy="60"
                r="5"
                className="thumb-anim thumb-vscr-bulb fill-amber-400"
              />
            </g>
          </svg>
          <div>
            <div className="relative h-[11px]">
              {CHAPTERS.map((chapter, index) => (
                <p
                  key={chapter}
                  className={`thumb-anim thumb-vscr-t${index} absolute inset-0 text-[8px] leading-[11px] font-semibold whitespace-nowrap`}
                  style={{ opacity: index === CHAPTERS.length - 1 ? 1 : 0 }}
                >
                  {chapter}
                </p>
              ))}
            </div>
            <div className="mt-[4px] h-[3px] overflow-hidden rounded-full bg-slate-200">
              <div className="thumb-anim thumb-vscr-bar h-full origin-left bg-slate-900" />
            </div>
          </div>
        </div>
        <ThumbCursor motion="thumb-vscr-cursor" />
      </div>
    </ThumbStage>
  );
}
