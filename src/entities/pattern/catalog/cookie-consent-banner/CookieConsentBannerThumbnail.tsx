import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as CookieConsentBannerDemo: click 필수만 허용 → 필수 쿠키만 허용했어요. */
export function CookieConsentBannerThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[10px] left-[14px] h-[92px] w-[148px] overflow-hidden rounded-xl border border-slate-200 bg-white p-[8px]">
        <div className="thumb-anim thumb-cookie-ask space-y-[6px]">
          <p className="text-[7px] font-semibold text-slate-900">쿠키 사용 안내</p>
          <p className="text-[5.2px] leading-[7.5px] text-slate-600">
            필수만 허용, 모두 허용, 항목별 설정을 고를 수 있어요.
          </p>
          <div className="grid grid-cols-2 gap-[4px] pt-[3px] text-[5.5px] font-medium">
            <span className="rounded border border-slate-300 py-[4px] text-center text-slate-800">
              필수만 허용
            </span>
            <span className="rounded bg-slate-900 py-[4px] text-center text-white">모두 허용</span>
          </div>
          <p className="text-center text-[5px] text-slate-500">항목별 설정</p>
        </div>

        <div className="thumb-anim thumb-cookie-done absolute inset-[8px] flex flex-col justify-center space-y-[5px] bg-white opacity-0">
          <p className="text-[6.5px] font-medium text-emerald-700">필수 쿠키만 허용했어요.</p>
          <span className="w-fit rounded border border-slate-200 px-[6px] py-[2.5px] text-[5.2px] text-slate-700">
            쿠키 설정 다시 열기
          </span>
        </div>
      </div>
      <ThumbCursor motion="thumb-cookie-cursor" />
    </ThumbStage>
  );
}
