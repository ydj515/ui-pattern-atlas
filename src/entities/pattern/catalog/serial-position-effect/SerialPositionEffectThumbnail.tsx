import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Instagram bottom tab bar start/end anchoring in SerialPositionEffectDemo. */
export function SerialPositionEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">인스타그램</span>
        <span>홈 · 프로필</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div className="thumb-anim thumb-serp-a absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="rounded border border-slate-200 bg-white p-[5px]">
            <p className="font-semibold text-slate-900">홈</p>
            <p className="mt-[2px] text-[4.8px] text-slate-500">
              맨 앞(초두 위치)에 고정된 기본 피드
            </p>
          </div>
          <div className="grid grid-cols-5 gap-[2px] rounded border border-slate-200 bg-white p-[2.5px] text-center text-[4.8px]">
            <span className="rounded bg-slate-900 py-[2px] font-semibold text-white">홈</span>
            <span className="py-[2px] text-slate-500">검색</span>
            <span className="py-[2px] text-slate-500">만들기</span>
            <span className="py-[2px] text-slate-500">릴스</span>
            <span className="rounded bg-blue-50 py-[2px] font-semibold text-blue-800">프로필</span>
          </div>
        </div>
        <div
          className="thumb-anim thumb-serp-b absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="rounded border border-slate-200 bg-white p-[5px]">
            <p className="font-semibold text-slate-900">프로필</p>
            <p className="mt-[2px] text-[4.8px] text-slate-500">
              맨 끝(최신 위치)에 고정된 내 공간
            </p>
          </div>
          <div className="grid grid-cols-5 gap-[2px] rounded border border-slate-200 bg-white p-[2.5px] text-center text-[4.8px]">
            <span className="rounded bg-blue-50 py-[2px] font-semibold text-blue-800">홈</span>
            <span className="py-[2px] text-slate-500">검색</span>
            <span className="py-[2px] text-slate-500">만들기</span>
            <span className="py-[2px] text-slate-500">릴스</span>
            <span className="rounded bg-slate-900 py-[2px] font-semibold text-white">프로필</span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-serp-cursor" />
    </ThumbStage>
  );
}
