import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const DAYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;

/** Replays the GitHub 13-day -> 14-day contribution streak in SunkCostDemo. */
export function SunkCostThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">깃허브</span>
        <span>커밋 잔디 기록</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-hm-sunk-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <div className="flex justify-between">
              <b className="text-slate-900">커밋 잔디 기록</b>
              <b className="text-emerald-700">연속 13일</b>
            </div>
            <div className="mt-[5px] grid grid-cols-7 gap-[2px]">
              {DAYS.map((day) => (
                <span
                  key={day}
                  className={`h-[9px] rounded-[2px] ${
                    day <= 13
                      ? day % 3 === 0
                        ? "bg-emerald-500"
                        : "bg-emerald-300"
                      : "border border-dashed border-slate-300 bg-white"
                  }`}
                />
              ))}
            </div>
          </div>
          <span className="block rounded bg-slate-900 py-[3px] text-center font-semibold text-white">
            오늘 커밋 기록하기
          </span>
        </div>
        <div className="thumb-anim thumb-hm-sunk-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <div className="flex justify-between">
              <b className="text-slate-900">커밋 잔디 기록</b>
              <b className="text-emerald-700">연속 14일</b>
            </div>
            <div className="mt-[5px] grid grid-cols-7 gap-[2px]">
              {DAYS.map((day) => (
                <span
                  key={day}
                  className={`h-[9px] rounded-[2px] ${
                    day === 14
                      ? "bg-emerald-600"
                      : day % 3 === 0
                        ? "bg-emerald-500"
                        : "bg-emerald-300"
                  }`}
                />
              ))}
            </div>
          </div>
          <span className="block rounded bg-slate-900 py-[3px] text-center font-semibold text-white">
            오늘 기록 되돌리기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-hm-sunk-cursor" />
    </ThumbStage>
  );
}
