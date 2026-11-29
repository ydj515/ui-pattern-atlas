import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as CanvasSplitViewDemo: click 초안에 반영 on the left → right canvas updates v1 → v2. */
export function CanvasSplitViewThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[8px] left-[8px] grid h-[96px] w-[160px] grid-cols-2 overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex flex-col justify-between border-r border-slate-200 bg-slate-50 p-[6px]">
          <p className="rounded-md bg-slate-900 px-[5px] py-[3px] text-[5.2px] leading-[7px] text-white">
            공지 초안을 더 간결하게 줄여 줘
          </p>
          <span className="rounded bg-blue-600 py-[3px] text-center text-[5.5px] font-medium text-white">
            초안에 반영
          </span>
        </div>

        <div className="relative p-[6px]">
          <div className="thumb-anim thumb-csv-v1 absolute inset-[6px]">
            <div className="flex items-center justify-between text-[5.8px]">
              <span className="font-semibold text-slate-900">공지 초안</span>
              <span className="rounded bg-blue-50 px-[3px] text-[5px] text-blue-700">v1</span>
            </div>
            <p className="mt-[5px] rounded border border-slate-200 p-[4px] text-[5.2px] leading-[7.5px] text-slate-700">
              금요일 오후 3시에 정기 점검이 예정되어 있습니다.
            </p>
          </div>

          <div className="thumb-anim thumb-csv-v2 absolute inset-[6px] opacity-0">
            <div className="flex items-center justify-between text-[5.8px]">
              <span className="font-semibold text-slate-900">공지 초안</span>
              <span className="rounded bg-blue-50 px-[3px] text-[5px] text-blue-700">v2</span>
            </div>
            <p className="mt-[5px] rounded border border-blue-200 bg-blue-50/40 p-[4px] text-[5.5px] font-medium leading-[8px] text-slate-900">
              금요일 15시 정기 점검 안내
            </p>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-csv-cursor" />
    </ThumbStage>
  );
}
