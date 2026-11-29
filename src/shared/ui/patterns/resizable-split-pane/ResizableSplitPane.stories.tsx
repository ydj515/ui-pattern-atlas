import type { Meta, StoryObj } from "@storybook/react-vite";

import { ResizableSplitPane } from "@/shared/ui/patterns/resizable-split-pane/ResizableSplitPane";

const meta = {
  title: "Patterns/Layout/Resizable Split Pane",
  component: ResizableSplitPane,
  args: {
    ratio: 40,
    onChange: () => {},
    left: <p className="text-xs font-medium text-slate-700">목록 패널</p>,
    right: <p className="text-xs text-slate-700">본문 편집 영역</p>,
  },
} satisfies Meta<typeof ResizableSplitPane>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WideLeft: Story = { args: { ratio: 60 } };
