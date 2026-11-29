import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

/** Same flow as KeyboardShortcutsModalDemo: click ? 단축키 보기 → opens shortcut sheet modal. */
export function KeyboardShortcutsModalThumbnail() {
  return (
    <ThumbStage>
      <div className="absolute inset-0 bg-slate-50 p-[12px]">
        <div className="mt-[28px] flex items-center justify-between rounded-lg border border-slate-200 bg-white px-[8px] py-[7px]">
          <span className="text-[5.8px] text-slate-600">단축키 목록 확인</span>
          <span className="rounded border border-slate-200 bg-slate-50 px-[5px] py-[2px] text-[5.5px] font-medium text-slate-800">
            ? 단축키 보기
          </span>
        </div>
      </div>

      <div className="thumb-anim thumb-kbdm-sheet absolute inset-[10px] rounded-xl border border-slate-200 bg-white p-[8px] shadow-md opacity-0">
        <div className="mb-[5px] flex items-center justify-between">
          <span className="text-[7px] font-semibold text-slate-900">단축키 안내</span>
          <span className="text-[5.5px] text-slate-400">Esc</span>
        </div>
        <div className="divide-y divide-slate-100 text-[5.5px]">
          <p className="flex items-center justify-between py-[4px]">
            <span className="text-slate-700">빠른 검색</span>
            <span className="rounded border border-slate-300 bg-slate-50 px-[3px] font-mono">
              ⌘ K
            </span>
          </p>
          <p className="flex items-center justify-between py-[4px]">
            <span className="text-slate-700">새 문서 만들기</span>
            <span className="rounded border border-slate-300 bg-slate-50 px-[3px] font-mono">
              N
            </span>
          </p>
          <p className="flex items-center justify-between py-[4px]">
            <span className="text-slate-700">단축키 안내 열기</span>
            <span className="rounded border border-slate-300 bg-slate-50 px-[3px] font-mono">
              ?
            </span>
          </p>
        </div>
      </div>
      <ThumbCursor motion="thumb-kbdm-cursor" />
    </ThumbStage>
  );
}
