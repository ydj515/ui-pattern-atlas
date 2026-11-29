import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Naver Map card-region grouping toggle in LawOfCommonRegionDemo. */
export function LawOfCommonRegionThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">네이버 지도</span>
        <span>카드 영역 분리</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div
          className="thumb-anim thumb-creg-a absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">경계 없음</span>
            <span className="py-[1.5px] text-center text-slate-600">카드 영역 분리</span>
          </div>
          <div className="space-y-[3px] px-[2px]">
            <p className="font-semibold text-slate-900">성수 로스터리</p>
            <p className="text-[4.8px] text-emerald-700">영업 중 · 21:00 마감</p>
            <p className="font-semibold text-slate-900">도보 길찾기</p>
            <p className="text-[4.8px] text-slate-500">성수역 3번 출구에서 6분</p>
          </div>
        </div>
        <div className="thumb-anim thumb-creg-b absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="py-[1.5px] text-center text-slate-600">경계 없음</span>
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              카드 영역 분리
            </span>
          </div>
          <div className="space-y-[4px]">
            <div className="rounded border border-slate-200 bg-white p-[4px]">
              <p className="font-semibold text-slate-900">성수 로스터리</p>
              <p className="text-[4.8px] text-emerald-700">영업 중 · 21:00 마감</p>
            </div>
            <div className="rounded border border-slate-200 bg-white p-[4px]">
              <p className="font-semibold text-slate-900">도보 길찾기</p>
              <p className="text-[4.8px] text-slate-500">성수역 3번 출구에서 6분</p>
            </div>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-creg-cursor" />
    </ThumbStage>
  );
}
