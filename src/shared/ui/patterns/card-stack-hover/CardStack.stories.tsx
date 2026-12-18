import type { Meta, StoryObj } from "@storybook/react-vite";

import { CardStack } from "@/shared/ui/patterns/card-stack-hover/CardStack";

const photo = (tone: string) => <div className={`size-full ${tone}`} />;

const meta = {
  title: "Patterns/Card/Card Stack Hover",
  component: CardStack,
  args: {
    title: "서울숲 산책",
    meta: "사진 24장",
    href: "#seoul-forest",
    photos: [photo("bg-lime-300"), photo("bg-sky-300"), photo("bg-emerald-400")],
    spreadLabel: "펼치기",
  },
  decorators: [(Story) => <div className="w-44">{Story()}</div>],
} satisfies Meta<typeof CardStack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Stacked: Story = {};
export const Spread: Story = { args: { defaultSpread: true } };
export const NightAlbum: Story = {
  args: {
    title: "한강 야경",
    meta: "사진 18장",
    href: "#han-river",
    photos: [photo("bg-indigo-900"), photo("bg-slate-800"), photo("bg-blue-900")],
  },
};
