import { useState } from "react";

import { FlipCard } from "@/shared/ui/patterns/card-flip/FlipCard";

export function FlipCardDemo() {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="w-full max-w-xs">
      <FlipCard
        label="단어 카드"
        flipped={flipped}
        onFlippedChange={setFlipped}
        showBackLabel="뜻 보기"
        showFrontLabel="단어 보기"
        front={
          <div className="flex size-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs text-slate-500">오늘의 단어</p>
            <p className="text-3xl font-bold text-slate-900">resilience</p>
            <p className="text-sm text-slate-500">/rɪˈzɪliəns/</p>
          </div>
        }
        back={
          <div className="flex size-full flex-col justify-between rounded-2xl bg-slate-900 p-5 text-white shadow-sm">
            <p className="text-xs text-slate-300">명사</p>
            <p className="text-3xl font-bold">회복력</p>
            <p className="text-sm text-slate-200">어려움을 겪은 뒤 다시 일어서는 힘</p>
          </div>
        }
      />
    </div>
  );
}
