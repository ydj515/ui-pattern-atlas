import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Booking.com real remaining rooms update in ScarcityDemo. */
export function ScarcityThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">부킹닷컴</span>
        <span>객실 예약</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-dk-scarcity-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <b className="block text-[7.5px] text-slate-900">오션뷰 더블룸</b>
            <span className="block text-[5.5px] text-slate-600">11월 29일 · 1박 180,000원</span>
            <span className="mt-[4px] inline-block rounded bg-amber-100 px-[4px] py-[1px] text-[5.5px] font-semibold text-amber-900">
              남은 객실 2개
            </span>
          </div>
          <span className="block rounded bg-blue-700 py-[3px] text-center font-semibold text-white">
            객실 예약
          </span>
        </div>
        <div className="thumb-anim thumb-dk-scarcity-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div>
            <b className="block text-[7.5px] text-slate-900">오션뷰 더블룸</b>
            <span className="block text-[5.5px] text-slate-600">11월 29일 · 1박 180,000원</span>
            <span className="mt-[4px] inline-block rounded bg-amber-100 px-[4px] py-[1px] text-[5.5px] font-semibold text-amber-900">
              남은 객실 1개
            </span>
          </div>
          <span className="block rounded bg-blue-700 py-[3px] text-center font-semibold text-white">
            객실 예약
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-dk-scarcity-cursor" />
    </ThumbStage>
  );
}
