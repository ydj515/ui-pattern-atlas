import type { Meta, StoryObj } from "@storybook/react-vite";

import { StackingCards } from "@/shared/ui/patterns/stacking-cards/StackingCards";

const tones = ["bg-sky-100", "bg-amber-100", "bg-emerald-100", "bg-rose-100"];
const titles = [
  "회비 자동으로 모으기",
  "쓴 돈 바로 공유",
  "남은 돈 똑같이 나누기",
  "링크로 멤버 초대",
];

const meta = {
  title: "Patterns/Motion/Stacking Cards on Scroll",
  component: StackingCards,
  args: {
    label: "모임통장 기능 소개",
    cardHeight: 168,
    items: titles.map((title, index) => ({
      id: title,
      className: tones[index],
      content: <h3 className="p-4 text-base font-semibold text-slate-900">{title}</h3>,
    })),
  },
  decorators: [(Story) => <div className="w-80 bg-slate-50">{Story()}</div>],
} satisfies Meta<typeof StackingCards>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FourCards: Story = {};

/** Shorter cards with a deeper peek show more of each covered card. */
export const ShortCardsWideEdge: Story = { args: { cardHeight: 112, peek: 20 } };
