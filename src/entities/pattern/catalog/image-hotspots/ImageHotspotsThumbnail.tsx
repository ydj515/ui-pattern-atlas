import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const MARKER_BASE =
  "absolute z-20 grid size-[9px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white text-[7px] leading-none text-white shadow";
const MARKER = `${MARKER_BASE} bg-slate-900/80`;
const MARKER_ON = `${MARKER_BASE} bg-blue-600`;

/**
 * Same flow as ImageHotspotsDemo: press the marker beside the lens to read about the lens,
 * then the marker by the dial; the note swaps to the dial. Base frame is the dial note.
 * The camera is the demo's drawing at half size (viewBox cropped to the frame).
 */
export function ImageHotspotsThumbnail() {
  return (
    <ThumbStage>
      <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">카메라 살펴보기</p>
      <div className="absolute top-[15px] left-[8px] h-[95px] w-[160px] overflow-hidden rounded-md bg-slate-100">
        <svg viewBox="0 30 320 190" className="block size-full">
          <rect x="120" y="58" width="80" height="30" rx="6" className="fill-slate-700" />
          <rect x="70" y="62" width="36" height="20" rx="4" className="fill-slate-500" />
          {[76, 82, 88, 94, 100].map((ridge) => (
            <line key={ridge} x1={ridge} x2={ridge} y1="64" y2="80" className="stroke-slate-400" />
          ))}
          <rect x="220" y="66" width="24" height="16" rx="3" className="fill-slate-600" />
          <circle cx="232" cy="66" r="8" className="fill-slate-400" />
          <rect x="50" y="80" width="220" height="120" rx="16" className="fill-slate-800" />
          <rect x="50" y="80" width="34" height="120" rx="14" className="fill-slate-700" />
          <circle cx="160" cy="140" r="52" className="fill-slate-600" />
          <circle cx="160" cy="140" r="42" className="fill-slate-900" />
          <circle cx="160" cy="140" r="27" className="fill-sky-950" />
          <circle cx="150" cy="128" r="7" className="fill-white/30" />
        </svg>
      </div>

      {/* Markers: 다이얼, 렌즈. The open one turns blue and shows ×. */}
      <span className={`${MARKER} top-[36px] left-[52px]`}>+</span>
      <span className={`${MARKER_ON} thumb-anim thumb-hot-dial-on top-[36px] left-[52px]`}>×</span>
      <span className={`${MARKER} top-[70px] left-[120px]`}>+</span>
      <span
        className={`${MARKER_ON} thumb-anim thumb-hot-lens-on top-[70px] left-[120px] opacity-0`}
      >
        ×
      </span>

      <div className="thumb-anim thumb-hot-lens absolute top-[55px] left-[24px] z-10 w-[86px] rounded bg-white p-[4px] opacity-0 shadow-md ring-1 ring-slate-200">
        <p className="flex justify-between text-[6px] font-semibold">
          렌즈<span className="font-normal text-slate-400">×</span>
        </p>
        <p className="mt-[1px] text-[5px] leading-[7px] text-slate-600">
          35mm 단렌즈, 조리개 f/2. 어두운 실내에서도 밝게 찍혀요.
        </p>
      </div>
      <div className="thumb-anim thumb-hot-dial absolute top-[21px] left-[62px] z-10 w-[86px] rounded bg-white p-[4px] shadow-md ring-1 ring-slate-200">
        <p className="flex justify-between text-[6px] font-semibold">
          다이얼<span className="font-normal text-slate-400">×</span>
        </p>
        <p className="mt-[1px] text-[5px] leading-[7px] text-slate-600">
          돌려서 자동, 인물, 야경 같은 촬영 모드를 바꿔요.
        </p>
      </div>

      <ThumbCursor motion="thumb-hot-cursor" />
    </ThumbStage>
  );
}
