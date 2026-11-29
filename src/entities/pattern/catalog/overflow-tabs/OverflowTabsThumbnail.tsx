import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const TAB = "absolute top-0 h-[14px] text-center text-[6px] leading-[14px] text-slate-500";
const UNDERLINE = "absolute bottom-0 h-[1px] bg-slate-900";

/**
 * Same flow as OverflowTabsDemo: drag 패널 폭 from 340px to 240px so 파일, 활동 기록 and
 * 설정 move into 더 보기, then pick 활동 기록 there; the button takes its name and underline.
 * The base frame is the narrow panel with 활동 기록 selected.
 */
export function OverflowTabsThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-ovt absolute inset-0">
        <p className="absolute top-[6px] left-[8px] text-[5.5px] leading-[8px] text-slate-600">
          패널 폭
        </p>
        <span className="absolute top-[9.5px] left-[34px] h-[1px] w-[106px] rounded bg-slate-300" />
        <span className="thumb-anim thumb-ovt-knob absolute top-[7px] left-[31px] size-[6px] rounded-full bg-slate-900" />
        <p className="absolute top-[6px] left-[146px] text-[5.5px] leading-[8px] text-slate-600 tabular-nums">
          <span className="thumb-anim thumb-ovt-v340 absolute opacity-0">340px</span>
          <span className="thumb-anim thumb-ovt-v240">240px</span>
        </p>

        {/* 340px: every tab fits. */}
        <div className="thumb-anim thumb-ovt-wide absolute top-[20px] left-[8px] h-[84px] w-[160px] rounded-md border border-slate-200 bg-white px-[5px] opacity-0">
          <p className="mt-[3px] text-[7px] font-semibold">출시 일정</p>
          <div className="relative mt-[2px] h-[14px] border-b border-slate-200">
            <span className={`${TAB} left-0 w-[24px] font-semibold text-slate-900`}>개요</span>
            <span className={`${UNDERLINE} left-[5px] w-[14px]`} />
            <span className={`${TAB} left-[24px] w-[24px]`}>댓글</span>
            <span className={`${TAB} left-[48px] w-[24px]`}>파일</span>
            <span className={`${TAB} left-[72px] w-[38px]`}>활동 기록</span>
            <span className={`${TAB} left-[110px] w-[24px]`}>설정</span>
          </div>
          <p className="mt-[5px] text-[6px] text-slate-700">
            출시 일정과 담당자를 정리한 문서예요.
          </p>
        </div>

        {/* 240px: 파일, 활동 기록, 설정 move into 더 보기. */}
        <div className="thumb-anim thumb-ovt-narrow absolute top-[20px] left-[8px] h-[84px] w-[113px] rounded-md border border-slate-200 bg-white px-[5px]">
          <p className="mt-[3px] text-[7px] font-semibold">출시 일정</p>
          <div className="relative mt-[2px] h-[14px] border-b border-slate-200">
            <span className="thumb-anim thumb-ovt-before absolute inset-0 opacity-0">
              <span className={`${TAB} left-0 w-[24px] font-semibold text-slate-900`}>개요</span>
              <span className={`${UNDERLINE} left-[5px] w-[14px]`} />
              <span className={`${TAB} left-[48px] w-[38px] `}>더 보기 ▾</span>
            </span>
            <span className={`${TAB} left-[24px] w-[24px]`}>댓글</span>
            <span className="thumb-anim thumb-ovt-after absolute inset-0">
              <span className={`${TAB} left-0 w-[24px]`}>개요</span>
              <span className={`${TAB} left-[48px] w-[42px] font-semibold text-slate-900`}>
                활동 기록 ▾
              </span>
              <span className={`${UNDERLINE} left-[53px] w-[32px]`} />
            </span>
          </div>
          <p className="relative mt-[5px] text-[6px] leading-[9px] text-slate-700">
            <span className="thumb-anim thumb-ovt-before absolute inset-x-0 opacity-0">
              출시 일정과 담당자를 정리한 문서예요.
            </span>
            <span className="thumb-anim thumb-ovt-after absolute inset-x-0">
              오늘 오전 10시, 김서연 님이 일정을 수정했어요.
            </span>
          </p>
        </div>

        <div className="thumb-anim thumb-ovt-menu absolute top-[51px] left-[66px] z-10 w-[48px] rounded-[3px] border border-slate-200 bg-white py-[1px] text-[5.5px] text-slate-700 opacity-0 shadow-md">
          <p className="h-[9px] px-[4px] leading-[9px]">파일</p>
          <p className="relative h-[9px] px-[4px] leading-[9px]">
            <span className="thumb-anim thumb-ovt-hover absolute inset-0 bg-slate-100 opacity-0" />
            <span className="relative">활동 기록</span>
          </p>
          <p className="h-[9px] px-[4px] leading-[9px]">설정</p>
        </div>

        <ThumbCursor motion="thumb-ovt-cursor" />
      </div>
    </ThumbStage>
  );
}
