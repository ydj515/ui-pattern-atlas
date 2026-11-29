import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the KakaoBank pasted account normalization in PostelsLawDemo. */
export function PostelsLawThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">카카오뱅크</span>
        <span>자동 정리</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div className="thumb-anim thumb-post-a absolute inset-0 flex flex-col justify-between p-[6px]">
          <div>
            <p className="text-[5px] text-slate-500">받는 계좌번호</p>
            <p className="mt-[3px] rounded border border-slate-200 bg-white px-[5px] py-[4px] font-mono text-slate-800">
              카카오 3333-01-2345678
            </p>
          </div>
          <span className="rounded bg-slate-900 py-[4px] text-center text-[5.2px] font-medium text-white">
            계좌번호 붙여넣기
          </span>
        </div>
        <div
          className="thumb-anim thumb-post-b absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div>
            <p className="text-[5px] text-slate-500">받는 계좌번호</p>
            <p className="mt-[3px] rounded border border-emerald-300 bg-white px-[5px] py-[4px] font-mono text-slate-900">
              3333012345678
            </p>
            <p className="mt-[3px] text-[4.8px] font-medium text-emerald-700">
              하이픈과 문자를 빼고 계좌번호만 인식했어요
            </p>
          </div>
          <span className="rounded bg-slate-900 py-[4px] text-center text-[5.2px] font-medium text-white">
            원본 문자열 보기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-post-cursor" />
    </ThumbStage>
  );
}
