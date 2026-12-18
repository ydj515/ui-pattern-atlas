import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const WORDS =
  "매일 새벽 다섯 시, 망원동 골목에서 첫 반죽을 시작합니다. 오늘 구운 빵은 오늘만 팝니다.".split(
    " ",
  );

/**
 * Same passage as ScrollTextFillDemo: one slow swipe fills the 빵집 words from the first one on,
 * and swiping on past the last word brings up the shop's hours below it.
 */
export function ScrollTextFillThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-scroll-text-fill contents">
        <div className="absolute top-[4px] left-[24px] h-[104px] w-[128px] overflow-hidden rounded-lg border border-slate-200 bg-stone-900">
          <div className="thumb-anim thumb-stfill-page">
            <div className="flex h-[102px] items-center px-[9px]">
              <p className="text-[10px] leading-[14px] font-semibold text-stone-500">
                {WORDS.map((word, index) => (
                  <span key={index}>
                    <span className="relative inline-block">
                      {word}
                      <span
                        aria-hidden="true"
                        className={`thumb-anim thumb-stfill-w${index} absolute inset-0 text-amber-50`}
                      >
                        {word}
                      </span>
                    </span>{" "}
                  </span>
                ))}
              </p>
            </div>
            <div className="px-[9px] pb-[8px] text-[7px] leading-[10px] text-stone-300">
              <p className="text-[8px] font-semibold text-amber-50">망원 작은빵집</p>
              <p className="mt-[1px]">화요일 – 일요일 · 오전 8시부터 빵이 떨어질 때까지</p>
            </div>
          </div>
        </div>
        <ThumbCursor motion="thumb-stfill-cursor" />
      </div>
    </ThumbStage>
  );
}
