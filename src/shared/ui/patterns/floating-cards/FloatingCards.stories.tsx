import type { Meta, StoryObj } from "@storybook/react-vite";

import { FloatingCards } from "@/shared/ui/patterns/floating-cards/FloatingCards";

const card = (name: string) => (
  <div className="w-32 rounded-xl border border-slate-200 bg-white p-2 text-xs font-semibold shadow-sm">
    {name}
  </div>
);

const meta = {
  title: "Patterns/Motion/Floating Cards",
  component: FloatingCards,
  args: {
    cards: [
      { id: "a", content: card("성수 가죽 공방"), x: 24, y: 16, depth: 2 },
      { id: "b", content: card("망원 도자기"), x: 78, y: 18, depth: 1 },
      { id: "c", content: card("연남 드로잉"), x: 30, y: 84, depth: 0 },
    ],
    pauseLabel: "움직임 멈추기",
    playLabel: "움직임 재생",
    className: "h-72 w-96 rounded-2xl bg-slate-50",
    children: <p className="text-2xl font-bold">이번 주말엔 동네 공방에서</p>,
  },
} satisfies Meta<typeof FloatingCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NearCardsOnly: Story = {
  args: {
    cards: [
      { id: "a", content: card("성수 가죽 공방"), x: 24, y: 18, depth: 2 },
      { id: "b", content: card("한남 향수 만들기"), x: 76, y: 82, depth: 2 },
    ],
  },
};
