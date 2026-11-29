import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Apple iOS Optimized Battery Charging default switch in DefaultEffectDemo. */
export function DefaultEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">애플 iOS</span>
        <span>최적화된 배터리 충전</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 p-[7px] text-[6px]">
        <div
          className="thumb-anim thumb-dk-default-effect-a absolute inset-[7px] flex flex-col justify-between"
          style={{ opacity: 0 }}
        >
          <div className="flex items-center justify-between rounded-md bg-white px-[6px] py-[6px] shadow-xs">
            <div>
              <b className="block text-[6.5px] text-slate-900">최적화된 배터리 충전</b>
              <span className="block text-[5px] text-slate-500">직접 끔 · 항상 100%까지 충전</span>
            </div>
            <span className="relative block h-[10px] w-[18px] shrink-0 rounded-full bg-slate-300">
              <span className="absolute top-[1px] left-[1px] size-[8px] rounded-full bg-white" />
            </span>
          </div>
          <span className="block text-[5px] text-slate-600">
            배터리 노화를 줄이도록 충전 패턴을 학습해 80% 이후 충전을 천천히 마쳐요.
          </span>
        </div>
        <div className="thumb-anim thumb-dk-default-effect-b absolute inset-[7px] flex flex-col justify-between">
          <div className="flex items-center justify-between rounded-md bg-white px-[6px] py-[6px] shadow-xs">
            <div>
              <b className="block text-[6.5px] text-slate-900">최적화된 배터리 충전</b>
              <span className="block text-[5px] text-emerald-700">
                기본 켜짐 · 80% 이후 속도 조절
              </span>
            </div>
            <span className="relative block h-[10px] w-[18px] shrink-0 rounded-full bg-emerald-500">
              <span className="absolute top-[1px] right-[1px] size-[8px] rounded-full bg-white" />
            </span>
          </div>
          <span className="block text-[5px] text-slate-600">
            배터리 노화를 줄이도록 충전 패턴을 학습해 80% 이후 충전을 천천히 마쳐요.
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-dk-default-effect-cursor" />
    </ThumbStage>
  );
}
