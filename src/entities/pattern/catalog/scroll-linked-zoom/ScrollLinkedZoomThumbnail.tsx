import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same page as ScrollLinkedZoomDemo: the 빛과 그림자 poster shrinks into place, then the details rise. */
export function ScrollLinkedZoomThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-scroll-linked-zoom contents">
        <div className="absolute top-[4px] left-[24px] h-[104px] w-[128px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <div className="thumb-anim thumb-szoom-poster absolute top-[8px] left-[44px] h-[54px] w-[40px] overflow-hidden rounded-[3px] bg-slate-900">
            <svg viewBox="0 0 128 176" aria-hidden="true" className="absolute inset-0 size-full">
              <circle cx="84" cy="52" r="30" className="fill-amber-300" />
              <path d="M0 176 0 118 128 70v106Z" className="fill-slate-700" />
              <path d="M0 176 0 140 128 104v72Z" className="fill-slate-800" />
            </svg>
            <b className="absolute bottom-[3px] left-[3px] text-[4.5px] leading-[6px] whitespace-nowrap text-white">
              빛과 그림자
            </b>
          </div>
          <div className="thumb-anim thumb-szoom-after absolute inset-x-0 top-[68px] h-[36px] bg-white px-[8px] pt-[4px] text-[6px] leading-[8px]">
            <p className="text-[7px] leading-[9px] font-semibold">빛과 그림자 사진전</p>
            <p className="text-slate-600">성수 아트홀 2층</p>
            <p className="text-slate-600">15,000원</p>
          </div>
        </div>
        <ThumbCursor motion="thumb-szoom-cursor" />
      </div>
    </ThumbStage>
  );
}
