import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as ContextPillsDemo: remove 이전 대화 기억 chip → count drops 3개 → 2개. */
export function ContextPillsThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[7px] left-[12px] h-[98px] w-[152px] rounded-lg border border-slate-200 bg-white p-[7px]">
        <div className="relative h-[10px] text-[5.5px] text-slate-500">
          <span className="thumb-anim thumb-ctxp-before absolute left-0">참조 중 3개</span>
          <span className="thumb-anim thumb-ctxp-after absolute left-0 opacity-0">참조 중 2개</span>
        </div>

        <div className="mt-[5px] flex flex-wrap gap-[3px] text-[5.2px] font-medium">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-[5px] py-[2px] text-slate-800">
            기획서.md ×
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-[5px] py-[2px] text-slate-800">
            디자인 규칙 ×
          </span>
          <span className="thumb-anim thumb-ctxp-before rounded-full border border-violet-200 bg-violet-50 px-[5px] py-[2px] text-violet-900">
            이전 대화 기억 ×
          </span>
        </div>

        <p className="absolute inset-x-[7px] bottom-[9px] rounded-md border border-slate-200 bg-slate-50 px-[6px] py-[4px] text-[5.5px] text-slate-700">
          이 기준으로 화면 검토해 줘
        </p>
      </div>
      <ThumbCursor motion="thumb-ctxp-cursor" />
    </ThumbStage>
  );
}
