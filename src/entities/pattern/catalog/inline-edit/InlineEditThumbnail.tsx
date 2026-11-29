import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as InlineEditDemo: click 상반기 출시 계획 → inline input → 하반기 출시 계획 saved. */
export function InlineEditThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[14px] left-[16px] h-[84px] w-[144px] rounded-xl border border-slate-200 bg-white p-[9px]">
        <p className="text-[5.5px] text-slate-500">문서 제목</p>
        <div className="relative mt-[6px] h-[22px]">
          <div className="thumb-anim thumb-inedit-s1 absolute inset-0 flex items-center justify-between rounded bg-slate-50 px-[6px] text-[7px] font-semibold text-slate-900">
            <span>상반기 출시 계획</span>
            <span className="text-[5.5px] font-normal text-slate-400">수정</span>
          </div>
          <div className="thumb-anim thumb-inedit-s2 absolute inset-0 flex items-center rounded border border-blue-500 bg-white px-[6px] text-[7px] font-semibold text-slate-900 opacity-0">
            하반기 출시 계획
          </div>
          <div className="thumb-anim thumb-inedit-s3 absolute inset-0 flex items-center justify-between rounded px-[6px] text-[7px] font-semibold text-slate-900 opacity-0">
            <span>하반기 출시 계획</span>
            <span className="text-[5.5px] font-normal text-slate-400">수정</span>
          </div>
        </div>
        <p className="thumb-anim thumb-inedit-s3 mt-[10px] text-[5.5px] text-emerald-700 opacity-0">
          제목을 바로 저장했어요.
        </p>
      </div>
      <ThumbCursor motion="thumb-inedit-cursor" />
    </ThumbStage>
  );
}
