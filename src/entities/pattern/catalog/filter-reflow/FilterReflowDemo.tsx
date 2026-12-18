import { useId, useState } from "react";

import { FilterReflow } from "@/shared/ui/patterns/filter-reflow/FilterReflow";

const POPUPS = [
  { name: "니트 마켓", place: "성수", kind: "패션", tone: "from-rose-200 to-rose-400" },
  { name: "베이글 하우스", place: "연남", kind: "음식", tone: "from-amber-200 to-amber-400" },
  { name: "필름 사진전", place: "서울숲", kind: "전시", tone: "from-sky-200 to-sky-400" },
  { name: "스니커즈 랩", place: "성수", kind: "패션", tone: "from-slate-200 to-slate-400" },
  { name: "젤라토 바", place: "망원", kind: "음식", tone: "from-lime-200 to-emerald-400" },
  { name: "도자기 전시", place: "한남", kind: "전시", tone: "from-stone-200 to-orange-300" },
] as const;

type Popup = (typeof POPUPS)[number];

const KINDS = ["전체", "패션", "음식", "전시"] as const;

export function FilterReflowDemo() {
  const name = useId();
  const [kind, setKind] = useState<(typeof KINDS)[number]>("전체");
  const shown = kind === "전체" ? POPUPS : POPUPS.filter((popup) => popup.kind === kind);

  return (
    <section className="min-h-64 w-full max-w-sm space-y-3">
      <fieldset className="flex gap-1.5">
        <legend className="sr-only">종류</legend>
        {KINDS.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 has-checked:border-slate-900 has-checked:bg-slate-900 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-600"
          >
            <input
              type="radio"
              name={name}
              value={option}
              checked={kind === option}
              onChange={() => setKind(option)}
              className="sr-only"
            />
            {option}
          </label>
        ))}
      </fieldset>
      <p role="status" className="text-xs text-slate-600">
        이번 주 팝업 {shown.length}곳
      </p>
      <FilterReflow
        label="이번 주 팝업"
        items={shown}
        getKey={(popup: Popup) => popup.name}
        renderItem={(popup: Popup) => (
          <article className="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div className={`h-12 bg-linear-to-br ${popup.tone}`} />
            <p className="truncate px-2 pt-1.5 text-xs font-semibold text-slate-900">
              {popup.name}
            </p>
            <p className="px-2 pb-2 text-[11px] text-slate-500">
              {popup.place} · {popup.kind}
            </p>
          </article>
        )}
      />
    </section>
  );
}
