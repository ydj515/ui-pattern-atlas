import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const PHOTOS = [
  { label: "성수 카페.jpg", tone: "from-amber-200 to-orange-300" },
  { label: "서울숲.jpg", tone: "from-lime-200 to-emerald-400" },
  { label: "한강.jpg", tone: "from-sky-200 to-blue-400" },
  { label: "골목.jpg", tone: "from-stone-200 to-stone-400" },
  { label: "전시.jpg", tone: "from-rose-200 to-pink-400" },
  { label: "야경.jpg", tone: "from-indigo-300 to-slate-700" },
];
// Tiles are 44×34 at x 14 / 66 / 118 and y 20 / 60.
const tileX = (index: number) => 14 + (index % 3) * 52;
const tileY = (index: number) => 20 + Math.floor(index / 3) * 40;

/**
 * Same flow as MarqueeSelectionDemo: drag a box from the empty corner across the first row
 * (1 → 2 → 3 photos selected as each edge is crossed), then shrink it back so only two stay.
 * The box is drawn as a fill plus four 1px edges so scaling never thickens the border.
 */
export function MarqueeSelectionThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-marq absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">파일 보관함</p>
        <div className="absolute top-[14px] left-[8px] h-[86px] w-[160px] rounded-md border border-slate-200 bg-slate-50" />
        {PHOTOS.map((photo, index) => (
          <div
            key={photo.label}
            className="absolute h-[34px] w-[44px] rounded-[3px] p-[2px]"
            style={{ left: tileX(index), top: tileY(index) }}
          >
            {index < 3 && (
              <span
                className={`thumb-anim thumb-marq-t${index} absolute inset-0 rounded-[3px] bg-blue-100 ring-1 ring-blue-500 ${index === 2 ? "opacity-0" : ""}`}
              />
            )}
            <span
              className={`relative block h-[22px] rounded-[2px] bg-linear-to-br ${photo.tone}`}
            />
            <span className="relative mt-[2px] block truncate text-[4.5px] leading-none text-slate-700">
              {photo.label}
            </span>
          </div>
        ))}

        <span className="thumb-anim thumb-marq-fill absolute top-[17px] left-[11px] size-px origin-top-left bg-blue-500/10 opacity-0" />
        <span className="thumb-anim thumb-marq-top absolute top-[17px] left-[11px] size-px origin-top-left bg-blue-500 opacity-0" />
        <span className="thumb-anim thumb-marq-left absolute top-[17px] left-[11px] size-px origin-top-left bg-blue-500 opacity-0" />
        <span className="thumb-anim thumb-marq-bottom absolute top-[17px] left-[11px] size-px origin-top-left bg-blue-500 opacity-0" />
        <span className="thumb-anim thumb-marq-right absolute top-[17px] left-[11px] size-px origin-top-left bg-blue-500 opacity-0" />

        <p className="absolute top-[103px] left-[8px] text-[5.5px] whitespace-nowrap text-slate-600">
          <span className="thumb-anim thumb-marq-c0 absolute opacity-0">
            빈 곳에서 끌어 여러 장을 고르세요
          </span>
          <span className="thumb-anim thumb-marq-c1 absolute opacity-0">사진 1장 선택됨</span>
          <span className="thumb-anim thumb-marq-c2 absolute opacity-0">사진 2장 선택됨</span>
          <span className="thumb-anim thumb-marq-c3 absolute opacity-0">사진 3장 선택됨</span>
          <span className="thumb-anim thumb-marq-c2b absolute">사진 2장 선택됨</span>
        </p>

        <ThumbCursor motion="thumb-marq-cursor" />
      </div>
    </ThumbStage>
  );
}
