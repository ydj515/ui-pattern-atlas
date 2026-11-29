import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Toss uniform vs grouped whitespace account list in LawOfProximityDemo. */
export function LawOfProximityThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">토스</span>
        <span>여백 묶기</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div
          className="thumb-anim thumb-prox-a absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">균일 간격</span>
            <span className="py-[1.5px] text-center text-slate-600">여백 묶기</span>
          </div>
          <div className="space-y-[3px]">
            <p className="text-slate-500">토스뱅크 통장</p>
            <p className="font-bold text-slate-900">1,240,000원</p>
            <p className="text-slate-500">모으기 통장</p>
            <p className="font-bold text-slate-900">350,000원</p>
          </div>
        </div>
        <div className="thumb-anim thumb-prox-b absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="py-[1.5px] text-center text-slate-600">균일 간격</span>
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">여백 묶기</span>
          </div>
          <div className="space-y-[9px]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[5px] text-slate-500">토스뱅크 통장</p>
                <p className="font-bold text-slate-900">1,240,000원</p>
              </div>
              <span className="rounded bg-slate-200 px-[4px] py-[1.5px] text-[4.8px]">송금</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[5px] text-slate-500">모으기 통장</p>
                <p className="font-bold text-slate-900">350,000원</p>
              </div>
              <span className="rounded bg-slate-200 px-[4px] py-[1.5px] text-[4.8px]">채우기</span>
            </div>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-prox-cursor" />
    </ThumbStage>
  );
}
