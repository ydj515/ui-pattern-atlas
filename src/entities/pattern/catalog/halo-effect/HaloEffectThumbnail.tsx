import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Coupang rating vs balanced delivery/return info toggle in HaloEffectDemo. */
export function HaloEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">쿠팡</span>
        <span>배송·반품 함께 표기</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div
          className="thumb-anim thumb-halo-a absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              별점만 강조
            </span>
            <span className="py-[1.5px] text-center text-slate-600">배송·반품 함께 표기</span>
          </div>
          <div className="rounded border border-slate-200 bg-white p-[5px]">
            <p className="font-semibold text-slate-900">리넨 셔츠 · 39,000원</p>
            <p className="mt-[3px] font-semibold text-amber-600">★ 4.9 (후기 1,240)</p>
          </div>
        </div>
        <div className="thumb-anim thumb-halo-b absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="py-[1.5px] text-center text-slate-600">별점만 강조</span>
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              배송·반품 함께 표기
            </span>
          </div>
          <div className="rounded border border-blue-200 bg-white p-[5px]">
            <p className="font-semibold text-slate-900">리넨 셔츠 · 39,000원</p>
            <p className="mt-[2px] font-semibold text-amber-600">★ 4.9 (후기 1,240)</p>
            <p className="mt-[2px] text-[4.8px] text-slate-600">
              해외 배송 7일 소요 · 반품비 3,000원
            </p>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-halo-cursor" />
    </ThumbStage>
  );
}
