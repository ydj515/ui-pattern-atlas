import { useState } from "react";

import { KeyboardShortcutsModal } from "@/shared/ui/patterns/keyboard-shortcuts-modal/KeyboardShortcutsModal";

const SHORTCUTS = [
  { keys: ["⌘", "K"], description: "빠른 검색" },
  { keys: ["N"], description: "새 문서 만들기" },
  { keys: ["?"], description: "단축키 안내 열기" },
] as const;

export function KeyboardShortcutsModalDemo() {
  const [open, setOpen] = useState(false);

  // The trigger stays mounted under the sheet so focus can return to it on close.
  return (
    <div className="grid w-full max-w-xs place-items-center">
      <div
        inert={open}
        className={`flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 [grid-area:1/1] ${open ? "invisible" : ""}`}
      >
        <span className="text-xs text-slate-600">단축키 목록 확인</span>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
        >
          <kbd className="font-mono">?</kbd>
          <span>단축키 보기</span>
        </button>
      </div>
      <div className="w-full [grid-area:1/1]">
        <KeyboardShortcutsModal open={open} shortcuts={SHORTCUTS} onClose={() => setOpen(false)} />
      </div>
    </div>
  );
}
