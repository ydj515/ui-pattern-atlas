import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same list as ActiveSessionsDemo: click 로그아웃 on Windows PC → row fades and status announces it. */
export function ActiveSessionsThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute top-[6px] left-[12px] h-[100px] w-[152px] overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-[7px] py-[4px] text-[5.8px] font-semibold text-slate-900">
          현재 기기 · 원격 로그아웃
        </div>
        <ul className="divide-y divide-slate-100 text-[5.5px]">
          <li className="flex items-center justify-between px-[7px] py-[5px]">
            <div>
              <p className="font-medium text-slate-900">MacBook Pro</p>
              <p className="text-[4.8px] text-slate-500">서울 · 지금 사용 중</p>
            </div>
            <span className="rounded-full bg-emerald-50 px-[4px] py-[1px] text-[4.8px] text-emerald-700">
              현재 기기
            </span>
          </li>
          <li className="flex items-center justify-between px-[7px] py-[5px]">
            <div>
              <p className="font-medium text-slate-900">iPhone 16</p>
              <p className="text-[4.8px] text-slate-500">서울 · 12분 전</p>
            </div>
            <span className="rounded border border-slate-200 px-[4px] py-[1px] text-[4.8px] text-slate-600">
              로그아웃
            </span>
          </li>
          <li className="thumb-anim thumb-asess-row flex items-center justify-between px-[7px] py-[5px]">
            <div>
              <p className="font-medium text-slate-900">Windows PC</p>
              <p className="text-[4.8px] text-slate-500">부산 · 어제</p>
            </div>
            <span className="rounded border border-slate-200 px-[4px] py-[1px] text-[4.8px] text-slate-600">
              로그아웃
            </span>
          </li>
        </ul>
        <p className="thumb-anim thumb-asess-done absolute inset-x-[7px] bottom-[6px] text-[5.5px] font-medium text-emerald-700 opacity-0">
          Windows PC 기기를 로그아웃했어요.
        </p>
      </div>
      <ThumbCursor motion="thumb-asess-cursor" />
    </ThumbStage>
  );
}
