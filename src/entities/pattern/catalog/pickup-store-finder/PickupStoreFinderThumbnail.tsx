import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Map is 50×58 at (8, 38); pins use the demo's percentages.
const pin = (x: number, y: number) => ({ left: 8 + x * 0.5, top: 38 + y * 0.58 });
const STEP =
  "absolute grid size-[8px] place-items-center rounded-[1.5px] border border-slate-300 text-[6px] leading-none text-slate-600";
const CARD = "absolute left-[62px] h-[18px] w-[106px] rounded-[3px] border px-[4px] py-[2px]";

/**
 * Same flow as PickupStoreFinderDemo: with 성수점 chosen, raise 머그컵 from 1 to 2. 성수점 has
 * only one mug, so its pin and card show the same shortage while it stays chosen until the
 * person picks another store. Base frame: after the change.
 */
export function PickupStoreFinderThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-pick absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">매장 픽업</p>
        {["텀블러", "머그컵"].map((name, index) => (
          <div
            key={name}
            className="absolute left-[8px] h-[10px] w-[160px]"
            style={{ top: 13 + index * 11 }}
          >
            <span className="text-[6px] leading-[10px]">{name}</span>
            <span className={`${STEP} top-[1px] left-[132px]`}>−</span>
            <span className={`${STEP} top-[1px] left-[152px]`}>+</span>
            <span className="absolute top-0 left-[140px] w-[12px] text-center text-[6px] leading-[10px] tabular-nums">
              {index === 0 ? (
                "1"
              ) : (
                <>
                  <span className="thumb-anim thumb-pick-before absolute inset-0 opacity-0">1</span>
                  <span className="thumb-anim thumb-pick-after absolute inset-0">2</span>
                </>
              )}
            </span>
          </div>
        ))}

        <span className="absolute top-[38px] left-[8px] h-[58px] w-[50px] overflow-hidden rounded-[3px] bg-emerald-50">
          <span className="absolute top-1/2 -left-[4px] h-[4px] w-[60px] -rotate-12 bg-sky-200" />
        </span>
        <span
          className="absolute size-[9px] -translate-1/2 rounded-full bg-slate-900 ring-1 ring-white"
          style={pin(30, 35)}
        />
        <span
          className="thumb-anim thumb-pick-after absolute grid size-[9px] -translate-1/2 place-items-center rounded-full bg-slate-900 text-[6px] leading-none font-semibold text-white ring-1 ring-amber-400"
          style={pin(30, 35)}
        >
          !
        </span>
        <span
          className="absolute size-[6px] -translate-1/2 rounded-full bg-slate-500"
          style={pin(75, 30)}
        />
        <span
          className="absolute grid size-[7px] -translate-1/2 place-items-center rounded-full bg-slate-500 text-[5px] leading-none font-semibold text-white ring-1 ring-amber-400"
          style={pin(35, 78)}
        >
          !
        </span>

        <div className={`${CARD} top-[38px] border-slate-900 bg-slate-50`}>
          <p className="text-[6px] leading-[7px] font-medium">성수점</p>
          <p className="relative text-[5px] leading-[7px]">
            <span className="thumb-anim thumb-pick-before absolute text-emerald-700 opacity-0">
              ✓ 모두 픽업 가능
            </span>
            <span className="thumb-anim thumb-pick-after absolute text-amber-700">
              ! 머그컵 1개 부족
            </span>
          </p>
        </div>
        <div className={`${CARD} top-[58px] border-slate-200`}>
          <p className="text-[6px] leading-[7px] font-medium">건대점</p>
          <p className="text-[5px] leading-[7px] text-emerald-700">✓ 모두 픽업 가능</p>
        </div>
        <div className={`${CARD} top-[78px] border-slate-200`}>
          <p className="text-[6px] leading-[7px] font-medium">왕십리점</p>
          <p className="text-[5px] leading-[7px] text-amber-700">! 텀블러 1개 부족</p>
        </div>

        <p className="absolute top-[100px] left-[8px] text-[5.5px] text-slate-700">
          <span className="thumb-anim thumb-pick-before absolute whitespace-nowrap opacity-0">
            {/* Separate text nodes, as the demo builds this line from the store name. */}
            {"성수점"}에서 픽업해요
          </span>
          <span className="thumb-anim thumb-pick-after absolute whitespace-nowrap">
            성수점: 머그컵 1개 부족 · 다른 매장을 고르세요
          </span>
        </p>

        <ThumbCursor motion="thumb-pick-cursor" />
      </div>
    </ThumbStage>
  );
}
