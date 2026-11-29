import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Replays the Figma button component color and radius customization in IkeaEffectDemo. */
export function IkeaEffectThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] right-[12px] left-[12px] flex items-center justify-between text-[5.5px] text-slate-500">
        <span className="font-semibold text-slate-700">피그마</span>
        <span>내 버튼 컴포넌트</span>
      </div>
      <div className="absolute top-[20px] left-[12px] h-[86px] w-[152px] overflow-hidden rounded-[10px] border border-slate-200 bg-slate-50 text-[6px]">
        <div
          className="thumb-anim thumb-hm-ikea-a absolute inset-0 flex flex-col justify-between p-[7px]"
          style={{ opacity: 0 }}
        >
          <div className="flex items-center justify-between rounded-md bg-white p-[5px] shadow-xs">
            <div>
              <b className="block text-[6.5px] text-slate-900">내 버튼 컴포넌트</b>
              <span className="block text-[5px] text-slate-500">인디고 · 기본 모서리</span>
            </div>
            <span className="rounded bg-indigo-600 px-[6px] py-[2px] text-[5.5px] font-semibold text-white">
              저장
            </span>
          </div>
          <div className="flex gap-[3px] text-[5px]">
            <span className="rounded bg-slate-900 px-[5px] py-[2px] text-white">인디고</span>
            <span className="rounded border border-slate-200 bg-white px-[5px] py-[2px]">
              에메랄드
            </span>
            <span className="ml-auto rounded border border-slate-200 bg-white px-[5px] py-[2px]">
              둥글게
            </span>
          </div>
        </div>
        <div className="thumb-anim thumb-hm-ikea-b absolute inset-0 flex flex-col justify-between p-[7px]">
          <div className="flex items-center justify-between rounded-md bg-white p-[5px] shadow-xs">
            <div>
              <b className="block text-[6.5px] text-slate-900">내 버튼 컴포넌트</b>
              <span className="block text-[5px] text-emerald-700">에메랄드 · 둥근 모서리</span>
            </div>
            <span className="rounded-full bg-emerald-600 px-[6px] py-[2px] text-[5.5px] font-semibold text-white">
              저장
            </span>
          </div>
          <div className="flex gap-[3px] text-[5px]">
            <span className="rounded border border-slate-200 bg-white px-[5px] py-[2px]">
              인디고
            </span>
            <span className="rounded bg-slate-900 px-[5px] py-[2px] text-white">에메랄드</span>
            <span className="ml-auto rounded bg-slate-900 px-[5px] py-[2px] text-white">
              둥글게
            </span>
          </div>
        </div>
      </div>
      <ThumbCursor motion="thumb-hm-ikea-cursor" />
    </ThumbStage>
  );
}
