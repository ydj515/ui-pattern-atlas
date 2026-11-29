import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as InlineAiDemo: click / AI 요청 → choose 문장 다듬기 → text updates inline. */
export function InlineAiThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[7px] left-[14px] h-[98px] w-[148px] rounded-lg border border-slate-200 bg-white p-[7px]">
        <div className="relative h-[28px]">
          <p className="thumb-anim thumb-iai-before absolute inset-0 text-[5.8px] leading-[8.5px] text-slate-800">
            내일 회의는 자료 준비가 필요하므로 미리 공유 부탁드립니다.
          </p>
          <p className="thumb-anim thumb-iai-after absolute inset-0 text-[6px] font-medium leading-[8.5px] text-blue-900 opacity-0">
            내일 회의 자료를 미리 공유해 주세요.
          </p>
        </div>

        <span className="mt-[4px] inline-flex items-center gap-[2px] rounded border border-slate-200 bg-slate-50 px-[5px] py-[2px] text-[5.5px] font-medium text-slate-700">
          / AI 요청
        </span>

        <div className="thumb-anim thumb-iai-menu mt-[4px] rounded-md border border-slate-200 bg-slate-50 p-[4px] opacity-0">
          <p className="rounded bg-white px-[4px] py-[2px] text-[5.5px] font-medium text-slate-900">
            문장 다듬기
          </p>
          <p className="px-[4px] py-[2px] text-[5.5px] text-slate-600">한 줄 요약</p>
        </div>
      </div>
      <ThumbCursor motion="thumb-iai-cursor" />
    </ThumbStage>
  );
}
