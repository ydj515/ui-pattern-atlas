import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same layout as NavigationRailDemo: click 받은함 on the vertical rail → main view switches. */
export function NavigationRailThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[8px] left-[16px] flex h-[96px] w-[144px] overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex w-[32px] shrink-0 flex-col items-center gap-[4px] border-r border-slate-200 bg-slate-50 py-[6px] text-[5px] font-medium">
          <span className="relative flex w-[24px] flex-col items-center rounded-md py-[3px]">
            <span className="thumb-anim thumb-navrail-home absolute inset-0 rounded-md bg-blue-100" />
            <span className="relative text-slate-800">홈</span>
          </span>
          <span className="relative flex w-[24px] flex-col items-center rounded-md py-[3px]">
            <span className="thumb-anim thumb-navrail-inbox absolute inset-0 rounded-md bg-blue-100 opacity-0" />
            <span className="relative text-slate-800">받은함</span>
          </span>
          <span className="flex w-[24px] flex-col items-center rounded-md py-[3px] text-slate-600">
            문서
          </span>
        </div>

        <div className="relative flex-1 p-[8px]">
          <div className="thumb-anim thumb-navrail-home absolute inset-[8px]">
            <p className="text-[7.5px] font-semibold text-slate-900">홈</p>
            <p className="mt-[4px] text-[5.5px] leading-[8px] text-slate-600">
              최근 활동과 요약 대시보드예요.
            </p>
          </div>
          <div className="thumb-anim thumb-navrail-inbox absolute inset-[8px] opacity-0">
            <p className="text-[7.5px] font-semibold text-slate-900">받은함</p>
            <p className="mt-[4px] text-[5.5px] leading-[8px] text-slate-600">
              읽지 않은 메시지 2건이 있어요.
            </p>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-navrail-cursor" />
    </ThumbStage>
  );
}
