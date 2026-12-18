import type { Meta, StoryObj } from "@storybook/react-vite";

import { FlipCard } from "@/shared/ui/patterns/card-flip/FlipCard";

const meta = {
  title: "Patterns/Motion/Card Flip",
  component: FlipCard,
  args: {
    label: "단어 카드",
    flipped: false,
    onFlippedChange: () => {},
    showBackLabel: "뜻 보기",
    showFrontLabel: "단어 보기",
    front: (
      <div className="grid size-full place-items-center rounded-2xl border border-slate-200 bg-white text-2xl font-bold">
        resilience
      </div>
    ),
    back: (
      <div className="grid size-full place-items-center rounded-2xl bg-slate-900 text-2xl font-bold text-white">
        회복력
      </div>
    ),
  },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof FlipCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Front: Story = {};
export const Back: Story = { args: { flipped: true } };
