import { useState } from "react";

import { SnapGrid, type GridCell } from "@/shared/ui/patterns/snap-to-grid/SnapGrid";

const WIDGETS = [
  { id: "weather", name: "날씨", value: "3°", column: 0, row: 0 },
  { id: "schedule", name: "일정", value: "2건", column: 0, row: 1 },
  { id: "steps", name: "걸음", value: "6,240", column: 3, row: 2 },
];

export function SnapGridDemo() {
  const [widgets, setWidgets] = useState(WIDGETS);

  function move(id: string, cell: GridCell) {
    setWidgets((current) =>
      current.map((widget) => (widget.id === id ? { ...widget, ...cell } : widget)),
    );
  }

  return (
    <section className="w-full max-w-76">
      <h3 className="mb-2 text-sm font-semibold text-slate-900">홈 화면 편집</h3>
      <SnapGrid
        columns={4}
        rows={3}
        widgets={widgets.map((widget) => ({
          ...widget,
          content: (
            <>
              <span className="text-[11px] text-slate-500">{widget.name}</span>
              <span className="text-sm font-semibold text-slate-900 tabular-nums">
                {widget.value}
              </span>
            </>
          ),
        }))}
        onMove={move}
        labels={{
          board: "홈 화면",
          instructions: "Enter로 집고 방향키로 옮긴 뒤 Enter로 놓아요. Esc는 취소",
          cell: (row, column) => `${row}행 ${column}열`,
          widget: (name, cell, value) => `${value ? `${name} ${value}` : name} 위젯, ${cell}`,
          picked: (name, cell) => `${name} 집음, ${cell}`,
          over: (cell, occupant) => (occupant ? `${cell}, ${occupant} 있음` : cell),
          dropped: (name, cell) => `${name} → ${cell}`,
          blocked: (name, occupant) => `${name} 제자리 · ${occupant} 칸이 차 있음`,
          cancelled: (name) => `${name} 제자리`,
        }}
      />
    </section>
  );
}
