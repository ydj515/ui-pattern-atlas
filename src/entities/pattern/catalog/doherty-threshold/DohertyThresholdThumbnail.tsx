import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Slack instant message send feedback in DohertyThresholdDemo. */
export function DohertyThresholdThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">슬랙</span>
        <span>즉시 반영 (0.1초)</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-ux-doherty-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <span className="block rounded bg-white px-[5px] py-[5px] text-[5.5px] text-amber-700">
            서버 응답 기다리는 중…
          </span>
          <span className="block rounded bg-slate-900 py-[3px] text-center font-semibold text-white">
            메시지 보내기
          </span>
        </div>
        <div className="thumb-anim thumb-ux-doherty-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <span className="block rounded bg-white px-[5px] py-[5px] text-[5.5px] font-medium text-slate-900">
            민수: 내일 10시 회의 괜찮아요!{" "}
            <span className="text-[4.5px] text-emerald-700">전송됨</span>
          </span>
          <span className="block rounded bg-slate-900 py-[3px] text-center font-semibold text-white">
            메시지 보내기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-ux-doherty-cursor" />
    </ThumbStage>
  );
}
