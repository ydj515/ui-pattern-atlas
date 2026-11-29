import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same request as ToolApprovalDemo: 메일 보내기 card → click 승인 → 메일 발송을 승인했어요. */
export function ToolApprovalThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[7px] left-[16px] h-[98px] w-[144px] overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex h-[18px] items-center justify-between border-b border-slate-100 bg-amber-50 px-[7px] text-[6px]">
          <span className="font-semibold text-amber-900">메일 보내기</span>
          <span className="thumb-anim thumb-toolapp-pending rounded-full bg-white px-[4px] text-[5px] text-slate-600 ring-1 ring-slate-200">
            승인
          </span>
        </div>
        <div className="space-y-[3px] px-[7px] py-[6px] text-[5.8px] text-slate-700">
          <p className="font-medium text-slate-900">팀 전체 (12명)</p>
          <p className="text-slate-600">주간 회의록 초안 발송</p>
        </div>

        <div className="thumb-anim thumb-toolapp-pending absolute inset-x-[7px] bottom-[8px] flex gap-[5px] text-[6px]">
          <span className="flex-1 rounded border border-slate-200 py-[3px] text-center text-slate-700">
            거절
          </span>
          <span className="flex-1 rounded bg-slate-900 py-[3px] text-center font-medium text-white">
            승인
          </span>
        </div>

        <p className="thumb-anim thumb-toolapp-done absolute inset-x-[7px] bottom-[10px] text-[6px] font-medium text-emerald-700 opacity-0">
          메일 발송을 승인했어요.
        </p>
      </div>
      <ThumbCursor motion="thumb-toolapp-cursor" />
    </ThumbStage>
  );
}
