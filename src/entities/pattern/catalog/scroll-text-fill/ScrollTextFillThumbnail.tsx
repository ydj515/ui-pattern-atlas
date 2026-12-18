import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const WORDS =
  "매일 새벽 다섯 시, 망원동 골목에서 첫 반죽을 시작합니다. 오늘 구운 빵은 오늘만 팝니다.".split(
    " ",
  );

/** Same passage as ScrollTextFillDemo: one slow swipe fills the 빵집 words from the first one on. */
export function ScrollTextFillThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-scroll-text-fill contents">
        <div className="absolute top-[4px] left-[24px] flex h-[104px] w-[128px] items-center overflow-hidden rounded-lg border border-slate-200 bg-stone-900 px-[9px]">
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
        <ThumbCursor motion="thumb-stfill-cursor" />
      </div>
    </ThumbStage>
  );
}
