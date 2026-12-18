import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// 3×2 board of 44px cells; the widget sits 2px inside the cells it covers.
const CELL = 44;
const LEFT = 22;
const TOP = 4;

const CATEGORIES = [
  { name: "식비", amount: 32 },
  { name: "쇼핑", amount: 21 },
  { name: "카페", amount: 12 },
];

function Handle() {
  return (
    <svg
      viewBox="0 0 12 12"
      className="absolute right-[2px] bottom-[2px] h-[6px] w-[6px] text-slate-400"
    >
      <path
        d="M11 4 4 11M11 8 8 11"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Widget({
  width,
  height,
  motion,
  hidden = false,
}: {
  readonly width: number;
  readonly height: number;
  readonly motion: string;
  readonly hidden?: boolean;
}) {
  return (
    <div
      className={`thumb-anim ${motion} absolute overflow-hidden rounded-[4px] bg-white p-[4px] shadow-sm ring-1 ring-slate-200`}
      style={{
        left: LEFT + 2,
        top: TOP + 2,
        width: width * CELL - 4,
        height: height * CELL - 4,
        ...(hidden ? { opacity: 0 } : {}),
      }}
    >
      <p className="text-[5px] text-slate-500">11월 지출</p>
      <p className="text-[8px] leading-[1.2] font-semibold">84만 원</p>
      {width > 1 && <p className="text-[4.8px] text-emerald-700">지난달보다 12만 원 적어요</p>}
      {height > 1 && (
        <div className="mt-[4px] space-y-[3px]">
          {CATEGORIES.map((category) => (
            <p key={category.name} className="flex items-center gap-[3px] text-[4.8px]">
              <span className="w-[10px] text-slate-600">{category.name}</span>
              <span className="h-[2.5px] flex-1 rounded-full bg-slate-100">
                <span
                  className="block h-full rounded-full bg-blue-500"
                  style={{ width: `${(category.amount / 32) * 100}%` }}
                />
              </span>
              <span className="w-[18px] text-right text-slate-700">{category.amount}만 원</span>
            </p>
          ))}
        </div>
      )}
      <Handle />
    </div>
  );
}

/**
 * Same widget as ResizableWidgetDemo: drag the corner handle right, then down. 11월 지출 snaps
 * from one cell to two wide (adds the comparison) and then two tall (adds the categories).
 * Base frame is the 2×2 widget.
 */
export function ResizableWidgetThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-resizable-widget contents">
        <div
          className="absolute rounded-md border border-slate-200 bg-slate-50"
          style={{ left: LEFT, top: TOP, width: CELL * 3, height: CELL * 2 }}
        />
        {Array.from({ length: 6 }, (_, index) => (
          <span
            key={index}
            className="absolute rounded-[4px] border border-dashed border-slate-200"
            style={{
              left: LEFT + (index % 3) * CELL + 2,
              top: TOP + Math.floor(index / 3) * CELL + 2,
              width: CELL - 4,
              height: CELL - 4,
            }}
          />
        ))}
        <Widget width={1} height={1} motion="thumb-rwid-one" hidden />
        <Widget width={2} height={1} motion="thumb-rwid-wide" hidden />
        <Widget width={2} height={2} motion="thumb-rwid-tall" />
        <div className="absolute top-[97px] left-[22px] h-[9px] w-[132px] text-[6.5px] text-slate-600">
          <p className="thumb-anim thumb-rwid-msg-wide absolute inset-0 opacity-0">
            가로 2칸 · 세로 1칸
          </p>
          <p className="thumb-anim thumb-rwid-msg-tall absolute inset-0">가로 2칸 · 세로 2칸</p>
        </div>
        <ThumbCursor motion="thumb-rwid-cursor" />
      </div>
    </ThumbStage>
  );
}
