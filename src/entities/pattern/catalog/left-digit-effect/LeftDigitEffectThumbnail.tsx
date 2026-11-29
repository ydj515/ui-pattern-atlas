import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the IKEA 10,000원 vs 9,900원 price tag toggle in LeftDigitEffectDemo. */
export function LeftDigitEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">이케아</span>
        <span>9,900원</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] bg-amber-300 text-[6px] text-slate-950">
        <div
          className="thumb-anim thumb-price-before absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <b className="block text-[6.5px]">LACK 보조 테이블</b>
            <p className="mt-[3px] text-[13px] font-black">
              <span className="rounded bg-slate-950 px-[3px] text-amber-300">10</span>,000원
            </p>
            <span className="block text-[5px] text-slate-800">
              실제 차이는 100원 · 앞자리 1만 원대
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px] font-bold">
            <span className="rounded bg-slate-950 py-[2px] text-center text-white">10,000원</span>
            <span className="rounded bg-white/80 py-[2px] text-center">9,900원</span>
          </div>
        </div>
        <div className="thumb-anim thumb-price-picked absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <b className="block text-[6.5px]">LACK 보조 테이블</b>
            <p className="mt-[3px] text-[13px] font-black">
              <span className="rounded bg-slate-950 px-[3px] text-amber-300">9</span>,900원
            </p>
            <span className="block text-[5px] text-slate-800">
              실제 차이는 100원 · 앞자리 9천 원대
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px] font-bold">
            <span className="rounded bg-white/80 py-[2px] text-center">10,000원</span>
            <span className="rounded bg-slate-950 py-[2px] text-center text-white">9,900원</span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-digit-cursor" />
    </ThumbStage>
  );
}
