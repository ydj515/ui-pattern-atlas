import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Nike Run Club 8km -> 9km -> 10km goal progress bar in GoalGradientDemo. */
export function GoalGradientThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">나이키 런 클럽</span>
        <span>이번 주 목표 10km</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] bg-slate-950 text-[6px] text-white">
        <div
          className="thumb-anim thumb-hm-goal-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <div className="flex justify-between">
              <b>이번 주 목표 10km</b>
              <b className="text-lime-300">8 / 10km</b>
            </div>
            <span className="mt-[5px] block h-[5px] overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-4/5 rounded-full bg-lime-400" />
            </span>
            <span className="mt-[4px] block text-[5px] text-slate-300">
              2km만 더 달리면 목표 달성
            </span>
          </div>
          <span className="block rounded bg-lime-400 py-[3px] text-center font-bold text-slate-950">
            1km 달리기 기록
          </span>
        </div>
        <div
          className="thumb-anim thumb-hm-goal-b absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <div className="flex justify-between">
              <b>이번 주 목표 10km</b>
              <b className="text-lime-300">9 / 10km</b>
            </div>
            <span className="mt-[5px] block h-[5px] overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-[90%] rounded-full bg-lime-400" />
            </span>
            <span className="mt-[4px] block text-[5px] text-slate-300">
              1km만 더 달리면 목표 달성
            </span>
          </div>
          <div className="flex gap-[3px]">
            <span className="flex-1 rounded bg-lime-400 py-[3px] text-center font-bold text-slate-950">
              1km 달리기 기록
            </span>
            <span className="rounded bg-white/15 px-[5px] py-[3px] text-center text-white">
              초기화
            </span>
          </div>
        </div>
        <div className="thumb-anim thumb-hm-goal-c absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <div className="flex justify-between">
              <b>이번 주 목표 10km</b>
              <b className="text-lime-300">10 / 10km</b>
            </div>
            <span className="mt-[5px] block h-[5px] overflow-hidden rounded-full bg-white/15">
              <span className="block h-full w-full rounded-full bg-lime-400" />
            </span>
            <span className="mt-[4px] block text-[5px] text-lime-300">이번 주 10km 목표 달성!</span>
          </div>
          <div className="flex gap-[3px]">
            <span className="flex-1 rounded bg-white/20 py-[3px] text-center font-bold text-slate-300">
              1km 달리기 기록
            </span>
            <span className="rounded bg-white/15 px-[5px] py-[3px] text-center text-white">
              초기화
            </span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-hm-goal-cursor" />
    </ThumbStage>
  );
}
