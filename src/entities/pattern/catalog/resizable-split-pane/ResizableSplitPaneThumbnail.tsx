import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same panes as ResizableSplitPaneDemo: separator & right pane glide smoothly with cursor drag. */
export function ResizableSplitPaneThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[10px] left-[10px] h-[92px] w-[156px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
        {/* Left pane sits underneath at max width so sliding the divider smoothly reveals it. */}
        <div className="h-full w-[94px] p-[6px]">
          <p className="text-[5.5px] font-semibold text-slate-900">목록</p>
          <p className="mt-[5px] truncate rounded bg-white px-[4px] py-[2px] text-[5px] text-slate-700 ring-1 ring-slate-200">
            디자인 가이드
          </p>
          <p className="mt-[3px] truncate px-[4px] py-[1px] text-[5px] text-slate-500">출시 일정</p>
        </div>

        {/* Separator + right pane slide smoothly together via compositor translateX. */}
        <div className="thumb-anim thumb-rsplit-slide absolute inset-y-0 left-[58px] flex w-[130px] bg-white">
          <div className="flex w-[6px] shrink-0 items-center justify-center border-x border-slate-200 bg-slate-100">
            <span className="h-[20px] w-[1.5px] rounded-full bg-blue-500" />
          </div>
          <div className="w-[92px] shrink-0 p-[6px]">
            <p className="text-[5.5px] font-semibold text-slate-900">본문</p>
            <p className="mt-[4px] text-[5px] leading-[7.5px] text-slate-600">
              가운데 구분선을 끌거나 방향키로 좌우 폭을 조절해 보세요.
            </p>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-rsplit-cursor" />
    </ThumbStage>
  );
}
