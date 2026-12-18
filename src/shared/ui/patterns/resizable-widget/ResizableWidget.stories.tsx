import type { Meta, StoryObj } from "@storybook/react-vite";

import {
  ResizableWidget,
  type WidgetSize,
} from "@/shared/ui/patterns/resizable-widget/ResizableWidget";

const sizeText = ({ width, height }: WidgetSize) => `가로 ${width}칸 · 세로 ${height}칸`;

const meta = {
  title: "Patterns/Gestures/Resizable Widget",
  component: ResizableWidget,
  args: {
    columns: 3,
    rows: 2,
    size: { width: 1, height: 1 },
    onResize: () => {},
    labels: {
      board: "홈 화면",
      handle: (size) => `크기 조절, ${sizeText(size)}`,
      instructions: "←→로 가로, ↑↓로 세로 칸 수를 바꿔요",
      size: sizeText,
    },
    children: (
      <>
        <p className="text-[11px] text-slate-500">11월 지출</p>
        <p className="text-lg font-semibold text-slate-900">84만 원</p>
      </>
    ),
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ResizableWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneCell: Story = {};
export const Wide: Story = { args: { size: { width: 2, height: 1 } } };
export const FullBoard: Story = { args: { size: { width: 3, height: 2 } } };
