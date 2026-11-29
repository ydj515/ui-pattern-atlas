import { OverflowTabs } from "@/shared/ui/patterns/overflow-tabs/OverflowTabs";
import { useState } from "react";
export function OverflowTabsDemo() {
  const [compact, setCompact] = useState(false);
  return (
    <section className="w-full max-w-sm space-y-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-900 shadow-sm">
      <h3 className="border-b border-slate-100 pb-2 text-base font-bold tracking-tight">
        프로젝트
      </h3>
      <button
        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium"
        onClick={() => setCompact(!compact)}
      >
        {compact ? "패널 넓히기" : "패널 좁히기"}
      </button>
      <div className={compact ? "w-40 max-w-full" : "w-full"}>
        <OverflowTabs
          moreLabel="더 보기"
          items={[
            { label: "개요", content: "11월 업데이트 출시 준비" },
            { label: "일정", content: "금요일 배포" },
            { label: "파일", content: "출시 기획서.pdf" },
            { label: "활동 기록", content: "기획서 문서 수정" },
          ]}
        />
      </div>
    </section>
  );
}
