import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const SWATCHES = ["bg-white", "bg-slate-900", "bg-slate-400"];
const SIZES = ["250", "260", "270", "280"];
// Swatches are 12px at x 9 / 26 / 43; size chips 37×16 at x 8 / 49 / 90 / 131, y 57.
const swatchX = (index: number) => 9 + index * 17;
const sizeX = (index: number) => 8 + index * 41;

/**
 * Same flow as ProductVariantSelectorDemo: with 흰색 chosen, pick 260 (구매하기 turns on),
 * then switch to 검정. 검정 260 is sold out, so the size is released with a notice and the
 * button asks for a size again. Base frame: 검정 with the notice.
 */
export function ProductVariantSelectorThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-vari absolute inset-0">
        <span className="absolute top-[5px] left-[8px] size-[16px] rounded-[3px] bg-linear-to-br from-slate-100 to-slate-300" />
        <p className="absolute top-[5px] left-[28px] text-[7px] leading-[9px] font-semibold">
          러닝화
        </p>
        <p className="absolute top-[14px] left-[28px] text-[5.5px] text-slate-600">89,000원</p>

        <p className="absolute top-[26px] left-[8px] text-[5px] text-slate-500">
          색상 ·{" "}
          <span className="relative">
            <span className="thumb-anim thumb-vari-white absolute font-medium text-slate-900 opacity-0">
              흰색
            </span>
            <span className="thumb-anim thumb-vari-black font-medium text-slate-900">검정</span>
          </span>
        </p>
        {SWATCHES.map((swatch, index) => (
          <span
            key={swatch}
            className={`absolute top-[33px] size-[12px] rounded-full border border-slate-300 ${swatch}`}
            style={{ left: swatchX(index) }}
          />
        ))}
        <span
          className="thumb-anim thumb-vari-white absolute top-[31px] size-[16px] rounded-full border-[1.5px] border-slate-900 opacity-0"
          style={{ left: swatchX(0) - 2 }}
        />
        <span
          className="thumb-anim thumb-vari-black absolute top-[31px] size-[16px] rounded-full border-[1.5px] border-slate-900"
          style={{ left: swatchX(1) - 2 }}
        />

        <p className="absolute top-[50px] left-[8px] text-[5px] text-slate-500">사이즈</p>
        {SIZES.map((size, index) => (
          <span
            key={size}
            className="absolute top-[57px] grid h-[16px] w-[37px] place-items-center rounded-[3px] border border-slate-300 text-[6.5px] tabular-nums"
            style={{ left: sizeX(index) }}
          >
            {size}
          </span>
        ))}
        <span
          className="thumb-anim thumb-vari-picked absolute top-[57px] grid h-[16px] w-[37px] place-items-center rounded-[3px] bg-slate-900 text-[6.5px] text-white opacity-0"
          style={{ left: sizeX(1) }}
        >
          260
        </span>
        <span
          className="thumb-anim thumb-vari-black absolute top-[57px] flex h-[16px] w-[37px] flex-col items-center justify-center rounded-[3px] border border-slate-200 bg-white text-slate-400"
          style={{ left: sizeX(1) }}
        >
          <span className="text-[6px] leading-[7px] line-through">260</span>
          <span className="text-[4px] leading-[5px]">품절</span>
        </span>

        <p className="thumb-anim thumb-vari-black absolute top-[77px] left-[8px] text-[5.5px] text-amber-700">
          검정 260은 품절이라 사이즈 선택을 풀었어요
        </p>
        <span className="thumb-anim thumb-vari-idle absolute top-[88px] left-[8px] grid h-[16px] w-[160px] place-items-center rounded-[3px] bg-slate-200 text-[6.5px] font-semibold text-slate-500">
          사이즈를 고르세요
        </span>
        <span className="thumb-anim thumb-vari-buy absolute top-[88px] left-[8px] grid h-[16px] w-[160px] place-items-center rounded-[3px] bg-slate-900 text-[6.5px] font-semibold text-white opacity-0">
          구매하기
        </span>

        <ThumbCursor motion="thumb-vari-cursor" />
      </div>
    </ThumbStage>
  );
}
