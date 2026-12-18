import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/**
 * Same word card as FlipCardDemo: 뜻 보기 turns resilience over to 회복력, and 단어 보기 turns it
 * back. Base frame is the front with 뜻 보기.
 */
export function FlipCardThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-card-flip contents">
        <div className="absolute top-[8px] left-[28px] h-[72px] w-[120px] [perspective:400px]">
          <div className="thumb-anim thumb-cflip-card relative size-full [transform-style:preserve-3d]">
            <div className="absolute inset-0 flex flex-col justify-between rounded-[8px] border border-slate-200 bg-white p-[8px] shadow-sm [backface-visibility:hidden]">
              <p className="text-[6px] text-slate-500">오늘의 단어</p>
              <p className="text-[15px] leading-[18px] font-bold whitespace-nowrap">resilience</p>
              <p className="text-[6px] text-slate-500">/rɪˈzɪliəns/</p>
            </div>
            <div className="absolute inset-0 flex flex-col justify-between rounded-[8px] bg-slate-900 p-[8px] text-white shadow-sm [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <p className="text-[6px] text-slate-300">명사</p>
              <p className="text-[15px] leading-[18px] font-bold">회복력</p>
              <p className="text-[6px] whitespace-nowrap text-slate-200">
                어려움을 겪은 뒤 다시 일어서는 힘
              </p>
            </div>
          </div>
        </div>
        <span className="absolute top-[87px] left-[66px] flex h-[16px] w-[44px] items-center justify-center rounded-full border border-slate-300 bg-white text-[7px] font-medium">
          <span className="thumb-anim thumb-cflip-front-label absolute whitespace-nowrap">
            뜻 보기
          </span>
          <span className="thumb-anim thumb-cflip-back-label absolute whitespace-nowrap opacity-0">
            단어 보기
          </span>
        </span>
        <ThumbCursor motion="thumb-cflip-cursor" />
      </div>
    </ThumbStage>
  );
}
