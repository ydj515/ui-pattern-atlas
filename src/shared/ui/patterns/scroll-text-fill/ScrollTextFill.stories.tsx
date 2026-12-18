import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollTextFill } from "@/shared/ui/patterns/scroll-text-fill/ScrollTextFill";

const meta = {
  title: "Patterns/Text Motion/Scroll-linked Text Fill",
  component: ScrollTextFill,
  args: {
    label: "빵집 이야기",
    text: "매일 새벽 다섯 시, 망원동 골목에서 첫 반죽을 시작합니다. 오늘 구운 빵은 오늘만 팝니다.",
  },
  decorators: [(Story) => <div className="w-80 border border-slate-200">{Story()}</div>],
} satisfies Meta<typeof ScrollTextFill>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Slate words on white, the default colours. */
export const OnLight: Story = {};

/** Warm words filling on a dark background. */
export const OnDark: Story = {
  args: { fromColor: "#78716c", toColor: "#fffbeb", className: "bg-stone-900" },
};
