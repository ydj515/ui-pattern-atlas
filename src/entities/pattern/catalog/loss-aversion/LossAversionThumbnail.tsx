import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Amazon Prime membership cancellation benefit summary in LossAversionDemo. */
export function LossAversionThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">아마존 프라임</span>
        <span>혜택 유지하기</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-white text-[6px]">
        <div
          className="thumb-anim thumb-dk-loss-aversion-a absolute inset-0 flex flex-col justify-between bg-slate-50 p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <b className="block text-[7px] text-slate-900">Prime 멤버십 이용 중</b>
            <span className="mt-[2px] block text-[5.5px] text-slate-600">
              무료 익일 배송 · Prime Video 이용 중
            </span>
          </div>
          <span className="block rounded border border-slate-300 bg-white py-[3px] text-center font-semibold text-slate-800">
            멤버십 해지 진행
          </span>
        </div>
        <div className="thumb-anim thumb-dk-loss-aversion-b absolute inset-0 flex flex-col justify-between bg-amber-50 p-[7px]">
          <div>
            <b className="block text-[6.5px] text-slate-900">해지하면 아래 혜택이 사라져요</b>
            <span className="mt-[2px] block text-[5px] text-amber-900">
              • 무료 익일 배송 혜택 종료
            </span>
            <span className="block text-[5px] text-amber-900">• Prime Video 시청 권한 종료</span>
          </div>
          <span className="block rounded bg-amber-400 py-[3px] text-center font-bold text-slate-950">
            혜택 유지하기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-dk-loss-aversion-cursor" />
    </ThumbStage>
  );
}
