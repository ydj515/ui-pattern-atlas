import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as FormattingToolbarDemo: click B in the floating toolbar → 핵심 일정 turns bold. */
export function FormattingToolbarThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[12px] left-[14px] h-[88px] w-[148px] rounded-xl border border-slate-200 bg-white p-[9px]">
        <div className="inline-flex items-center gap-[2px] rounded-md bg-slate-900 p-[3px] text-[6px] font-semibold text-white">
          <span className="relative rounded px-[5px] py-[1.5px]">
            <span className="thumb-anim thumb-fmttb-on absolute inset-0 rounded bg-blue-600 opacity-0" />
            <span className="relative">B</span>
          </span>
          <span className="rounded px-[5px] py-[1.5px] italic text-slate-300">I</span>
          <span className="rounded px-[4px] py-[1.5px] font-mono text-[5.5px] text-slate-300">
            &lt;/&gt;
          </span>
        </div>

        <div className="relative mt-[12px] text-[6.8px] leading-[11px] text-slate-700">
          <p className="thumb-anim thumb-fmttb-off absolute inset-0">
            출시 공지의{" "}
            <span className="rounded bg-blue-100 px-[2px] text-blue-950">핵심 일정</span>을 다시
            확인해 주세요.
          </p>
          <p className="thumb-anim thumb-fmttb-on absolute inset-0 opacity-0">
            출시 공지의{" "}
            <span className="rounded bg-blue-100 px-[2px] font-bold text-blue-950">핵심 일정</span>
            을 다시 확인해 주세요.
          </p>
        </div>
      </div>
      <ThumbCursor motion="thumb-fmttb-cursor" />
    </ThumbStage>
  );
}
