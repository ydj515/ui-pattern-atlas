import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { FilterReflow } from "@/shared/ui/patterns/filter-reflow/FilterReflow";

const POPUPS = [
  { name: "니트 마켓", kind: "패션" },
  { name: "베이글 하우스", kind: "음식" },
  { name: "필름 사진전", kind: "전시" },
  { name: "스니커즈 랩", kind: "패션" },
  { name: "젤라토 바", kind: "음식" },
  { name: "도자기 전시", kind: "전시" },
];

function Filtered({ initial }: { readonly initial: string }) {
  const [kind, setKind] = useState(initial);
  const shown = kind === "전체" ? POPUPS : POPUPS.filter((popup) => popup.kind === kind);
  return (
    <div className="w-80 space-y-3">
      <div className="flex gap-1.5">
        {["전체", "패션", "음식", "전시"].map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={kind === option}
            onClick={() => setKind(option)}
            className="rounded-full border border-slate-300 px-3 py-1 text-sm aria-pressed:bg-slate-900 aria-pressed:text-white"
          >
            {option}
          </button>
        ))}
      </div>
      <FilterReflow
        label="이번 주 팝업"
        items={shown}
        getKey={(popup) => popup.name}
        renderItem={(popup) => (
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs font-semibold">
            {popup.name}
          </div>
        )}
      />
    </div>
  );
}

const meta = {
  title: "Patterns/Motion/Filter Reflow",
  component: Filtered,
  args: { initial: "전체" },
} satisfies Meta<typeof Filtered>;

export default meta;
type Story = StoryObj<typeof meta>;

export const All: Story = {};
export const OneKind: Story = { args: { initial: "음식" } };
