import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Airbnb Guest Favorite badge and review count toggle in SocialProofDemo. */
export function SocialProofThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">에어비앤비</span>
        <span>게스트 선호</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-dk-social-proof-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div>
            <b className="block text-[7.5px] text-slate-900">서울 명동 부티크 호텔</b>
            <span className="block text-[6px] text-slate-600">1박 145,000원</span>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded bg-slate-900 py-[2px] text-center font-semibold text-white">
              숙소 정보만
            </span>
            <span className="rounded border border-slate-200 bg-white py-[2px] text-center text-slate-700">
              게스트 선호 표시
            </span>
          </div>
        </div>
        <div className="thumb-anim thumb-dk-social-proof-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div className="flex items-start justify-between">
            <div>
              <span className="inline-block rounded-full bg-rose-50 px-[4px] py-[1px] text-[5px] font-bold text-rose-700 ring-1 ring-rose-200">
                게스트 선호
              </span>
              <b className="mt-[2px] block text-[7.5px] text-slate-900">서울 명동 부티크 호텔</b>
              <span className="block text-[6px] text-slate-600">1박 145,000원</span>
            </div>
            <span className="text-right text-[6px] font-semibold text-slate-800">
              ★ 4.92
              <span className="block text-[4.5px] font-normal text-slate-500">후기 248개</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-[3px] text-[5px]">
            <span className="rounded border border-slate-200 bg-white py-[2px] text-center text-slate-700">
              숙소 정보만
            </span>
            <span className="rounded bg-rose-600 py-[2px] text-center font-semibold text-white">
              게스트 선호 표시
            </span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-dk-social-proof-cursor" />
    </ThumbStage>
  );
}
