import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Figma toolbar action-style unification toggle in LawOfSimilarityDemo. */
export function LawOfSimilarityThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">피그마</span>
        <span>역할별 통일</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[5.5px]">
        <div
          className="thumb-anim thumb-siml-a absolute inset-0 flex flex-col justify-between p-[6px]"
          style={{ opacity: 0 }}
        >
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              스타일 혼용
            </span>
            <span className="py-[1.5px] text-center text-slate-600">역할별 통일</span>
          </div>
          <div className="flex items-center justify-between rounded border border-slate-200 bg-white p-[5px]">
            <span className="font-semibold">랜딩 시안</span>
            <div className="flex gap-[2.5px] text-[4.8px]">
              <span className="rounded-full bg-emerald-600 px-[4px] py-[1.5px] text-white">
                복사
              </span>
              <span className="rounded border border-amber-400 bg-amber-50 px-[4px] py-[1.5px] text-amber-900">
                내보내기
              </span>
              <span className="rounded bg-blue-600 px-[4px] py-[1.5px] text-white">공유</span>
            </div>
          </div>
        </div>
        <div className="thumb-anim thumb-siml-b absolute inset-0 flex flex-col justify-between p-[6px]">
          <div className="grid grid-cols-2 gap-[2px] rounded bg-slate-200/80 p-[1.5px] text-[5px]">
            <span className="py-[1.5px] text-center text-slate-600">스타일 혼용</span>
            <span className="rounded bg-white py-[1.5px] text-center font-semibold">
              역할별 통일
            </span>
          </div>
          <div className="flex items-center justify-between rounded border border-slate-200 bg-white p-[5px]">
            <span className="font-semibold">랜딩 시안</span>
            <div className="flex gap-[2.5px] text-[4.8px]">
              <span className="rounded border border-slate-300 bg-white px-[4px] py-[1.5px] text-slate-700">
                복사
              </span>
              <span className="rounded border border-slate-300 bg-white px-[4px] py-[1.5px] text-slate-700">
                내보내기
              </span>
              <span className="rounded bg-blue-600 px-[4px] py-[1.5px] font-medium text-white">
                공유
              </span>
            </div>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-siml-cursor" />
    </ThumbStage>
  );
}
