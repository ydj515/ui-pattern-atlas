import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as SkipLinkDemo: focus/click 본문으로 건너뛰기 → jumps past nav straight to 본문 시작 영역. */
export function SkipLinkThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[7px] left-[16px] h-[98px] w-[144px] rounded-xl border border-slate-200 bg-white p-[7px]">
        <div className="flex items-center justify-between">
          <span className="rounded bg-slate-900 px-[6px] py-[2.5px] text-[5.5px] font-medium text-white">
            본문으로 건너뛰기
          </span>
          <span className="text-[4.8px] text-slate-400">Tab 첫 번째 요소</span>
        </div>

        <div className="mt-[6px] flex gap-[6px] border-y border-slate-100 py-[3px] text-[5.2px] text-slate-400">
          <span>홈</span>
          <span>소개</span>
          <span>문서</span>
          <span>문의</span>
        </div>

        <div className="relative mt-[6px] rounded-md bg-slate-50 p-[5px]">
          <span className="thumb-anim thumb-skiplk-focus absolute inset-0 rounded-md ring-[1.5px] ring-blue-600 opacity-0" />
          <p className="relative text-[6.5px] font-semibold text-slate-900">본문 시작 영역</p>
          <p className="thumb-anim thumb-skiplk-focus relative mt-[2px] text-[5px] text-blue-700 opacity-0">
            상단 메뉴를 건너뛰고 본문으로 이동했어요.
          </p>
        </div>
      </div>
      <ThumbCursor motion="thumb-skiplk-cursor" />
    </ThumbStage>
  );
}
