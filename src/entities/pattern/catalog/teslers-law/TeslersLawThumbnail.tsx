import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Uber GPS auto-detect pickup simplification in TeslersLawDemo. */
export function TeslersLawThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">우버</span>
        <span>자동 감지 (1칸)</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-ux-teslers-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div className="space-y-[2px] text-[5px] text-slate-600">
            <span className="block rounded border border-slate-300 bg-white px-[4px] py-[2px]">
              출발 시·구·동 입력
            </span>
            <span className="block rounded border border-slate-300 bg-white px-[4px] py-[2px]">
              출발 상세 위치 입력
            </span>
            <span className="block rounded border border-slate-300 bg-white px-[4px] py-[2px]">
              목적지 주소 입력
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded bg-slate-900 py-[2px] text-center font-semibold text-white">
              직접 입력 (3칸)
            </span>
            <span className="rounded border border-slate-200 bg-white py-[2px] text-center text-slate-700">
              자동 감지 (1칸)
            </span>
          </div>
        </div>
        <div className="thumb-anim thumb-ux-teslers-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div className="space-y-[3px]">
            <span className="block text-[5px] text-emerald-700">
              현재 위치 자동 감지 · 강남역 2번 출구
            </span>
            <b className="block rounded border border-slate-300 bg-white px-[5px] py-[5px] text-[6px] text-slate-900">
              어디로 갈까요? (목적지만 입력)
            </b>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded border border-slate-200 bg-white py-[2px] text-center text-slate-700">
              직접 입력 (3칸)
            </span>
            <span className="rounded bg-slate-900 py-[2px] text-center font-semibold text-white">
              자동 감지 (1칸)
            </span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-ux-teslers-cursor" />
    </ThumbStage>
  );
}
