import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same diff as DiffViewerDemo: click 바뀐 줄만 보기 → hides unchanged context lines. */
export function DiffViewerThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] left-[10px] h-[100px] w-[156px]">
        <div className="mb-[4px] flex items-center justify-between text-[5px]">
          <span className="text-slate-500">삭제 1줄 · 추가 1줄</span>
          <span className="rounded border border-slate-200 bg-white px-[4px] py-[1.5px] font-medium text-slate-700">
            바뀐 줄만 보기
          </span>
        </div>

        <div className="overflow-hidden rounded-md border border-slate-200 bg-white font-mono text-[5.5px]">
          <p className="border-b border-slate-200 bg-slate-50 px-[6px] py-[3px] font-sans font-semibold text-slate-700">
            shipping-policy.md
          </p>
          <div className="relative h-[66px]">
            <ul className="thumb-anim thumb-diffv-full absolute inset-0 divide-y divide-slate-100">
              <li className="px-[6px] py-[3.5px] text-slate-500"> 배송비 기준 안내</li>
              <li className="bg-rose-50 px-[6px] py-[3.5px] text-rose-900">
                - 50,000원 이상 무료배송
              </li>
              <li className="bg-emerald-50 px-[6px] py-[3.5px] text-emerald-900">
                + 30,000원 이상 무료배송
              </li>
              <li className="px-[6px] py-[3.5px] text-slate-500"> 도서 산간 지역 별도 부과</li>
            </ul>
            <ul className="thumb-anim thumb-diffv-only absolute inset-0 divide-y divide-slate-100 opacity-0">
              <li className="bg-rose-50 px-[6px] py-[5px] text-rose-900">
                - 50,000원 이상 무료배송
              </li>
              <li className="bg-emerald-50 px-[6px] py-[5px] text-emerald-900">
                + 30,000원 이상 무료배송
              </li>
            </ul>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-diffv-cursor" />
    </ThumbStage>
  );
}
