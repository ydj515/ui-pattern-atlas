import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the TikTok next-recommendation variable feed in VariableRewardDemo. */
export function VariableRewardThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">틱톡</span>
        <span>다음 추천 보기</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] bg-slate-950 text-[6px] text-white">
        <div
          className="thumb-anim thumb-hm-variable-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <span className="inline-block rounded-full bg-rose-500/20 px-[4px] py-[1px] text-[5px] font-bold text-rose-300">
              추천 · 요리 팁
            </span>
            <b className="mt-[4px] block text-[8px]">1분 계란말이 뒤집기</b>
          </div>
          <span className="block rounded bg-white py-[3px] text-center font-bold text-slate-950">
            다음 추천 보기
          </span>
        </div>
        <div className="thumb-anim thumb-hm-variable-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <span className="inline-block rounded-full bg-sky-500/20 px-[4px] py-[1px] text-[5px] font-bold text-sky-300">
              추천 · 디자인
            </span>
            <b className="mt-[4px] block text-[8px]">버튼 여백 4px 규칙</b>
          </div>
          <span className="block rounded bg-white py-[3px] text-center font-bold text-slate-950">
            다음 추천 보기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-hm-variable-cursor" />
    </ThumbStage>
  );
}
