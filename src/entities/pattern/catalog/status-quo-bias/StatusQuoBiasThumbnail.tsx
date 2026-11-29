import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the GitHub reversible feature-preview toggle in StatusQuoBiasDemo. */
export function StatusQuoBiasThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">깃허브</span>
        <span>언제든 복귀 가능</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div className="thumb-anim thumb-statq-a absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="rounded border border-slate-200 bg-white p-[5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold">기존 이슈 화면</span>
              <span className="rounded bg-blue-50 px-[3px] text-[4.8px] text-blue-700">
                미리보기
              </span>
            </div>
            <p className="mt-[2px] text-[4.8px] text-slate-500">
              기존 단축키와 데이터는 그대로 유지돼요.
            </p>
          </div>
          <span className="rounded bg-slate-900 py-[4px] text-center text-[5.2px] font-medium text-white">
            새 화면 체험해 보기
          </span>
        </div>
        <div
          className="thumb-anim thumb-statq-b absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="rounded border border-blue-200 bg-white p-[5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-blue-900">새 이슈 화면 체험 중</span>
              <span className="rounded bg-blue-50 px-[3px] text-[4.8px] text-blue-700">
                언제든 복귀 가능
              </span>
            </div>
            <p className="mt-[2px] text-[4.8px] text-slate-600">불편하면 바로 되돌릴 수 있어요.</p>
          </div>
          <span className="rounded bg-slate-900 py-[4px] text-center text-[5.2px] font-medium text-white">
            이전 화면으로 돌아가기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-statq-cursor" />
    </ThumbStage>
  );
}
