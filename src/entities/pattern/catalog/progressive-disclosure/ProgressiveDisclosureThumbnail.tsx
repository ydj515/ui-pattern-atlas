import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Apple Print advanced-options reveal in ProgressiveDisclosureDemo. */
export function ProgressiveDisclosureThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">애플</span>
        <span>고급 옵션</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 p-[6px] text-[5.5px]">
        <div className="flex h-[14px] items-center justify-between rounded border border-slate-200 bg-white px-[5px]">
          <span className="text-slate-500">프린터</span>
          <span className="font-medium text-slate-900">거실 프린터</span>
        </div>
        <div className="mt-[3px] flex h-[14px] items-center justify-between rounded border border-slate-200 bg-white px-[5px]">
          <span className="text-slate-500">매수</span>
          <span className="font-medium text-slate-900">1부</span>
        </div>
        <div className="relative mt-[4px] h-[15px]">
          <div className="thumb-anim thumb-ux-progressive-btn-closed absolute inset-0 flex items-center justify-between rounded border border-slate-200 bg-white px-[5px] text-[5px] font-medium text-slate-700">
            <span>고급 옵션</span>
            <span>펼치기 ▾</span>
          </div>
          <div
            className="thumb-anim thumb-ux-progressive-btn-open absolute inset-0 flex items-center justify-between rounded border border-slate-900 bg-slate-900 px-[5px] text-[5px] font-medium text-white"
            style={{ opacity: 0 }}
          >
            <span>고급 옵션</span>
            <span>접기 ▴</span>
          </div>
        </div>
        <div
          className="thumb-anim thumb-ux-progressive-panel mt-[4px] grid grid-cols-2 gap-[3px] text-[5px]"
          style={{ opacity: 0 }}
        >
          <div className="rounded border border-slate-200 bg-white px-[4px] py-[2px]">
            <span className="block text-[4.5px] text-slate-500">양면 인쇄</span>
            <span className="font-medium text-slate-900">끔</span>
          </div>
          <div className="rounded border border-slate-200 bg-white px-[4px] py-[2px]">
            <span className="block text-[4.5px] text-slate-500">배율</span>
            <span className="font-medium text-slate-900">100%</span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-ux-progressive-cursor" />
    </ThumbStage>
  );
}
