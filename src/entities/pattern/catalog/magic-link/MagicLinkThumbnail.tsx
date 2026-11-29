import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as MagicLinkDemo: submit sky@example.com → 메일함을 확인해 주세요. */
export function MagicLinkThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[7px] left-[18px] h-[98px] w-[140px] overflow-hidden rounded-xl border border-slate-200 bg-white p-[8px]">
        <div className="thumb-anim thumb-mlink-form space-y-[6px]">
          <p className="text-[5.5px] font-medium text-slate-600">이메일</p>
          <p className="rounded border border-slate-300 px-[6px] py-[4px] text-[6px] text-slate-800">
            sky@example.com
          </p>
          <p className="rounded-md bg-slate-900 py-[5px] text-center text-[6px] font-medium text-white">
            로그인 링크 받기
          </p>
        </div>

        <div className="thumb-anim thumb-mlink-sent absolute inset-[8px] flex flex-col justify-center space-y-[4px] bg-white opacity-0">
          <p className="text-[7px] font-semibold text-slate-900">메일함을 확인해 주세요</p>
          <p className="text-[5.5px] leading-[8px] text-slate-600">
            sky@example.com 로그인 링크 받기 안내
          </p>
        </div>
      </div>
      <ThumbCursor motion="thumb-mlink-cursor" />
    </ThumbStage>
  );
}
