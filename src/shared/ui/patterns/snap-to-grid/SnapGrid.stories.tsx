import type { Meta, StoryObj } from "@storybook/react-vite";

import { SnapGrid } from "@/shared/ui/patterns/snap-to-grid/SnapGrid";

const content = (name: string, value: string) => (
  <>
    <span className="text-[11px] text-slate-500">{name}</span>
    <span className="text-sm font-semibold text-slate-900">{value}</span>
  </>
);

const meta = {
  title: "Patterns/Gestures/Snap to Grid",
  component: SnapGrid,
  args: {
    columns: 4,
    rows: 3,
    widgets: [
      {
        id: "weather",
        name: "날씨",
        value: "3°",
        column: 0,
        row: 0,
        content: content("날씨", "3°"),
      },
      {
        id: "schedule",
        name: "일정",
        value: "2건",
        column: 1,
        row: 0,
        content: content("일정", "2건"),
      },
    ],
    onMove: () => {},
    labels: {
      board: "홈 화면",
      instructions: "Enter로 집고 방향키로 옮긴 뒤 Enter로 놓아요. Esc는 취소",
      cell: (row, column) => `${row}행 ${column}열`,
      widget: (name, cell, value) => `${value ? `${name} ${value}` : name} 위젯, ${cell}`,
      picked: (name, cell) => `${name} 집음, ${cell}`,
      over: (cell, occupant) => (occupant ? `${cell}, ${occupant} 있음` : cell),
      dropped: (name, cell) => `${name} → ${cell}`,
      blocked: (name, occupant) => `${name} 제자리 · ${occupant} 칸이 차 있음`,
      cancelled: (name) => `${name} 제자리`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof SnapGrid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoWidgets: Story = {};
export const FullRow: Story = {
  args: {
    widgets: ["날씨", "일정", "걸음", "메모"].map((name, column) => ({
      id: name,
      name,
      column,
      row: 0,
      content: content(name, "·"),
    })),
  },
};
