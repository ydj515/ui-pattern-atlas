import type { Meta, StoryObj } from "@storybook/react-vite";

import { MarqueeSelection } from "@/shared/ui/patterns/marquee-selection/MarqueeSelection";

const tones = [
  "bg-amber-200",
  "bg-lime-300",
  "bg-sky-300",
  "bg-stone-300",
  "bg-rose-300",
  "bg-indigo-400",
];

const meta = {
  title: "Patterns/List and Table/Marquee Selection",
  component: MarqueeSelection,
  args: {
    label: "사진",
    items: ["성수 카페", "서울숲", "한강", "골목", "전시", "야경"].map((name, index) => ({
      id: name,
      label: `${name}.jpg`,
      preview: <span className={`block h-12 ${tones[index]}`} />,
    })),
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof MarqueeSelection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const OneSelected: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "한강.jpg" }));
  },
};
