import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// 4×3 board of 30px cells; widgets sit 2px inside their cell.
const CELL = 30;
const LEFT = 28;
const TOP = 4;
const tile = (column: number, row: number) => ({
  left: LEFT + column * CELL + 2,
  top: TOP + row * CELL + 2,
});
const tileClass =
  "absolute flex h-[26px] w-[26px] flex-col justify-between rounded-[4px] bg-white p-[3px] ring-1 ring-slate-200";

/**
 * Same board as SnapGridDemo: drag 날씨 from 1행 1열; the outlined cell follows the nearest
 * cell and the widget settles into 2행 3열 on release. Base frame is the settled result.
 */
export function SnapGridThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-snap-to-grid contents">
        <div
          className="absolute rounded-md border border-slate-200 bg-slate-50"
          style={{ left: LEFT, top: TOP, width: CELL * 4, height: CELL * 3 }}
        />
        {Array.from({ length: 12 }, (_, index) => (
          <span
            key={index}
            className="absolute h-[26px] w-[26px] rounded-[4px] border border-dashed border-slate-200"
            style={tile(index % 4, Math.floor(index / 4))}
          />
        ))}
        <span
          className="thumb-anim thumb-snap-target absolute h-[26px] w-[26px] rounded-[4px] border-[1.5px] border-blue-500 bg-blue-100/70"
          style={{ ...tile(0, 0), opacity: 0 }}
        />
        <p className={tileClass} style={tile(0, 1)}>
          <span className="text-[5px] text-slate-500">일정</span>
          <span className="text-[6.5px] font-semibold">2건</span>
        </p>
        <p className={tileClass} style={tile(3, 2)}>
          <span className="text-[5px] text-slate-500">걸음</span>
          <span className="text-[6.5px] font-semibold">6,240</span>
        </p>
        <p
          className={`thumb-anim thumb-snap-widget z-10 shadow-sm ${tileClass}`}
          style={{ ...tile(0, 0), transform: "translate(60px, 30px)" }}
        >
          <span className="text-[5px] text-slate-500">날씨</span>
          <span className="text-[6.5px] font-semibold">3°</span>
        </p>
        <p className="thumb-anim thumb-snap-msg absolute top-[98px] left-[28px] text-[6.5px] text-slate-600">
          날씨 → 2행 3열
        </p>
        <ThumbCursor motion="thumb-snap-cursor" />
      </div>
    </ThumbStage>
  );
}
