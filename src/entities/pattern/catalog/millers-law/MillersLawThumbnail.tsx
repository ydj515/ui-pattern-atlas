import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Stripe 4-digit card number chunking toggle in MillersLawDemo. */
export function MillersLawThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">스트라이프</span>
        <span>4자리씩 묶기</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-ux-millers-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <span className="block text-[5.5px] text-slate-500">카드 번호</span>
            <b className="mt-[3px] block rounded border border-slate-300 bg-white px-[5px] py-[4px] font-mono text-[7px] text-slate-900">
              4242424242424242
            </b>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded bg-slate-900 py-[2px] text-center font-semibold text-white">
              16자리 붙이기
            </span>
            <span className="rounded border border-slate-200 bg-white py-[2px] text-center text-slate-700">
              4자리씩 묶기
            </span>
          </div>
        </div>
        <div className="thumb-anim thumb-ux-millers-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <span className="block text-[5.5px] text-slate-500">카드 번호</span>
            <b className="mt-[3px] block rounded border border-indigo-400 bg-white px-[5px] py-[4px] font-mono text-[7px] text-slate-900">
              4242 4242 4242 4242
            </b>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded border border-slate-200 bg-white py-[2px] text-center text-slate-700">
              16자리 붙이기
            </span>
            <span className="rounded bg-indigo-600 py-[2px] text-center font-semibold text-white">
              4자리씩 묶기
            </span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-ux-millers-cursor" />
    </ThumbStage>
  );
}
