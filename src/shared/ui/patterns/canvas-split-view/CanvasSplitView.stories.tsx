import type { Meta, StoryObj } from "@storybook/react-vite";

import { CanvasSplitView } from "@/shared/ui/patterns/canvas-split-view/CanvasSplitView";

const meta = {
  title: "Patterns/AI/Canvas Split View",
  component: CanvasSplitView,
  args: {
    chat: <p className="text-xs text-slate-700">공지 초안을 더 간결하게 줄여 줘</p>,
    title: "공지 초안",
    version: "v1",
    content: "금요일 오후 3시에 정기 점검이 예정되어 있습니다.",
    onChange: () => {},
  },
} satisfies Meta<typeof CanvasSplitView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InitialDraft: Story = {};
export const RevisedDraft: Story = {
  args: { version: "v2", content: "금요일 15시 정기 점검 안내" },
};
