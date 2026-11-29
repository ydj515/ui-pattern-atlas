import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Musinsa overall vs body-fit ranking filter in BandwagonEffectDemo. */
export function BandwagonEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">무신사</span>
        <span>내 체형 기준</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div
          className="thumb-anim thumb-bandw-a absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">전체 랭킹</span>
            <span className="py-[1.5px] text-center text-slate-600">내 체형 기준</span>
          </div>
          <div className="rounded border border-slate-200 bg-white p-[5px]">
            <span className="inline-block rounded bg-amber-100 px-[4px] py-[1px] text-[4.8px] font-semibold text-amber-900">
              실시간 전체 1위
            </span>
            <p className="mt-[2px] font-semibold text-slate-900">오버핏 코튼 셔츠</p>
            <p className="text-[4.8px] text-slate-500">오늘 2,400명 구매</p>
          </div>
        </div>
        <div className="thumb-anim thumb-bandw-b absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="py-[1.5px] text-center text-slate-600">전체 랭킹</span>
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              내 체형 기준
            </span>
          </div>
          <div className="rounded border border-blue-200 bg-white p-[5px]">
            <span className="inline-block rounded bg-blue-50 px-[4px] py-[1px] text-[4.8px] font-semibold text-blue-800">
              175cm · 20대 1위
            </span>
            <p className="mt-[2px] font-semibold text-slate-900">오버핏 코튼 셔츠</p>
            <p className="text-[4.8px] text-slate-600">비슷한 체형 구매자 78%가 L 사이즈 선택</p>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-bandw-cursor" />
    </ThumbStage>
  );
}
