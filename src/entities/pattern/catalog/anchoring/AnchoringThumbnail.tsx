import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Steam strikethrough list price and -50% badge in AnchoringDemo. */
export function AnchoringThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">스팀</span>
        <span>정가·할인율 표시</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] bg-slate-900 text-[6px] text-white">
        <div
          className="thumb-anim thumb-dk-anchoring-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <b className="block text-[7px]">인디 어드벤처 에디션</b>
          <div className="flex items-center justify-between rounded bg-slate-800 px-[6px] py-[4px]">
            <span className="text-[5.5px] text-slate-400">할인가</span>
            <b className="text-[9px] text-lime-300">₩32,000</b>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded bg-white py-[2px] text-center font-semibold text-slate-950">
              할인가만
            </span>
            <span className="rounded bg-white/10 py-[2px] text-center text-slate-300">
              정가·할인율 표시
            </span>
          </div>
        </div>
        <div className="thumb-anim thumb-dk-anchoring-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <b className="block text-[7px]">인디 어드벤처 에디션</b>
          <div className="flex items-center justify-between rounded bg-slate-800 px-[6px] py-[4px]">
            <span className="rounded bg-lime-400 px-[4px] py-[1px] text-[6.5px] font-black text-slate-950">
              -50%
            </span>
            <span className="text-right">
              <span className="block text-[5px] text-slate-400 line-through">₩64,000</span>
              <b className="block text-[9px] text-lime-300">₩32,000</b>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded bg-white/10 py-[2px] text-center text-slate-300">
              할인가만
            </span>
            <span className="rounded bg-lime-400 py-[2px] text-center font-semibold text-slate-950">
              정가·할인율 표시
            </span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-dk-anchoring-cursor" />
    </ThumbStage>
  );
}
