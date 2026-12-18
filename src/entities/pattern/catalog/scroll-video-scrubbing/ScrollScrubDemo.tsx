import { ScrollScrub } from "@/shared/ui/patterns/scroll-video-scrubbing/ScrollScrub";

const CHAPTERS = ["받침 놓기", "기둥 끼우기", "갓 씌우기", "불 켜기"];
const DURATION = 4;
const FRAMES = 96;
/** Last frame of each chapter, so a still that ends a step is captioned with that step. */
const CHAPTER_ENDS = CHAPTERS.map((_, index) =>
  Math.round(((index + 1) / CHAPTERS.length) * (FRAMES - 1)),
);

/** 0 before the part's quarter of the scene, 1 after it, eased in between. */
function part(progress: number, index: number) {
  const t = Math.min(1, Math.max(0, progress * CHAPTERS.length - index));
  return 1 - (1 - t) ** 3;
}

function Lamp({ progress }: { readonly progress: number }) {
  const base = part(progress, 0);
  const pole = part(progress, 1);
  const shade = part(progress, 2);
  const light = part(progress, 3);
  return (
    <svg viewBox="0 0 200 150" aria-hidden="true" className="h-44 w-full">
      <path d="M20 141h160" className="stroke-slate-300" strokeWidth="2" />
      <path d="M80 62h40l34 72H46Z" className="fill-amber-200" style={{ opacity: light * 0.7 }} />
      <ellipse
        cx="100"
        cy="134"
        rx="34"
        ry="7"
        className="fill-slate-700"
        style={{ opacity: base, transform: `translateY(${(base - 1) * 70}px)` }}
      />
      <rect
        x="97"
        y="58"
        width="6"
        height="76"
        rx="2"
        className="fill-slate-500"
        style={{ opacity: pole, transform: `translateY(${(pole - 1) * 60}px)` }}
      />
      <g
        style={{
          opacity: shade,
          transform: `translateY(${(shade - 1) * 50}px) rotate(${(1 - shade) * -20}deg)`,
          transformOrigin: "100px 46px",
        }}
      >
        <path
          d="M72 62h56l-12-32H84Z"
          className="fill-amber-100 stroke-slate-700"
          strokeWidth="2"
        />
        <circle cx="100" cy="60" r="5" className="fill-amber-400" style={{ opacity: light }} />
      </g>
    </svg>
  );
}

export function ScrollScrubDemo() {
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <ScrollScrub
        label="무드 스탠드 조립 영상"
        frameCount={FRAMES}
        duration={DURATION}
        distance={480}
        height={288}
        after={
          <div className="border-t border-slate-100 p-4 text-sm text-slate-700">
            <h3 className="font-semibold text-slate-900">무드 스탠드</h3>
            <p className="mt-1">부품을 끼워 맞추기만 하면 돼요. 공구는 필요 없어요.</p>
          </div>
        }
      >
        {({ progress, frame, time }) => {
          const chapter = CHAPTER_ENDS.findIndex((end) => frame <= end);
          return (
            <div className="flex h-full flex-col justify-between bg-slate-50 p-4">
              <Lamp progress={progress} />
              <div>
                <p aria-live="polite" className="text-base font-semibold text-slate-900">
                  {CHAPTERS[chapter]}
                </p>
                <div
                  aria-hidden="true"
                  className="mt-2 h-1 overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    className="h-full origin-left bg-slate-900"
                    style={{ transform: `scaleX(${progress})` }}
                  />
                </div>
                <p className="mt-1 flex justify-between text-xs text-slate-600 tabular-nums">
                  <span>
                    {time.toFixed(1)}초 / {DURATION.toFixed(1)}초
                  </span>
                  <span>
                    프레임 {frame + 1}/{FRAMES}
                  </span>
                </p>
              </div>
            </div>
          );
        }}
      </ScrollScrub>
    </div>
  );
}
