import { useState } from "react";

import {
  ResizableWidget,
  type WidgetSize,
} from "@/shared/ui/patterns/resizable-widget/ResizableWidget";

const SPENDING = [
  { name: "식비", amount: 32 },
  { name: "쇼핑", amount: 21 },
  { name: "카페", amount: 12 },
  { name: "기타", amount: 10 },
  { name: "교통", amount: 9 },
];

const sizeText = ({ width, height }: WidgetSize) => `가로 ${width}칸 · 세로 ${height}칸`;

export function ResizableWidgetDemo() {
  const [size, setSize] = useState<WidgetSize>({ width: 1, height: 1 });
  // A wider widget adds the comparison and amounts; a taller one adds the categories.
  const categories = size.height > 1 ? SPENDING.slice(0, size.width > 2 ? 5 : 3) : [];

  return (
    <section className="w-full max-w-xs">
      <h3 className="mb-2 text-sm font-semibold text-slate-900">위젯 편집</h3>
      <ResizableWidget
        columns={3}
        rows={2}
        size={size}
        onResize={setSize}
        labels={{
          board: "홈 화면",
          handle: (current) => `크기 조절, ${sizeText(current)}`,
          instructions: "←→로 가로, ↑↓로 세로 칸 수를 바꿔요",
          size: sizeText,
        }}
      >
        <p className="text-[11px] text-slate-500">11월 지출</p>
        <p className="text-lg font-semibold text-slate-900">84만 원</p>
        {size.width > 1 && (
          <p className="text-[11px] text-emerald-700">지난달보다 12만 원 적어요</p>
        )}
        {categories.length > 0 && (
          <ul aria-label="분류별 지출" className="mt-2 space-y-1.5">
            {categories.map((category) => (
              <li key={category.name} className="flex items-center gap-2 text-[11px]">
                <span className="w-7 shrink-0 text-slate-600">{category.name}</span>
                <span className="h-1.5 flex-1 rounded-full bg-slate-100">
                  <span
                    className="block h-full rounded-full bg-blue-500"
                    style={{ width: `${(category.amount / 32) * 100}%` }}
                  />
                </span>
                {size.width > 1 && (
                  <span className="w-10 shrink-0 text-right text-slate-700 tabular-nums">
                    {category.amount}만 원
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </ResizableWidget>
    </section>
  );
}
