import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Karrot preset listing toggle in ParkinsonsLawDemo. */
export function ParkinsonsLawThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">당근</span>
        <span>약 1분 완료</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div
          className="thumb-anim thumb-park-a absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">직접 입력</span>
            <span className="py-[1.5px] text-center text-slate-600">기본값 자동 채움</span>
          </div>
          <div className="rounded border border-slate-200 bg-white p-[5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold">내 물건 팔기</span>
              <span className="rounded bg-slate-100 px-[3px] text-[4.8px] text-slate-600">
                입력 6개
              </span>
            </div>
            <p className="mt-[3px] text-[4.8px] text-slate-500">
              동네, 카테고리, 장소, 가격을 모두 직접 입력
            </p>
          </div>
        </div>
        <div className="thumb-anim thumb-park-b absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="py-[1.5px] text-center text-slate-600">직접 입력</span>
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              기본값 자동 채움
            </span>
          </div>
          <div className="rounded border border-blue-200 bg-white p-[5px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold">내 물건 팔기</span>
              <span className="rounded bg-blue-50 px-[3px] text-[4.8px] font-medium text-blue-700">
                약 1분 완료
              </span>
            </div>
            <p className="mt-[3px] text-[4.8px] text-slate-700">
              성수동 · 거래 장소 자동 입력됨 · 제목만 쓰면 끝
            </p>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-park-cursor" />
    </ThumbStage>
  );
}
