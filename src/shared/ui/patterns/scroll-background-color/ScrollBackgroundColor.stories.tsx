import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollBackgroundColor } from "@/shared/ui/patterns/scroll-background-color/ScrollBackgroundColor";

const section = (id: string, color: string, name: string) => ({
  id,
  color,
  content: <h3 className="px-6 text-lg font-semibold text-slate-900">{name}</h3>,
});

const meta = {
  title: "Patterns/Motion/Scroll-linked Background Color",
  component: ScrollBackgroundColor,
  args: {
    label: "계절 메뉴",
    sections: [
      section("spring", "#ffe4e6", "벚꽃 라테"),
      section("summer", "#ffedd5", "자몽 에이드"),
      section("autumn", "#e7e5e4", "밤 라테"),
      section("winter", "#e0f2fe", "유자차"),
    ],
  },
  decorators: [(Story) => <div className="w-80 border border-slate-200">{Story()}</div>],
} satisfies Meta<typeof ScrollBackgroundColor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FourSeasons: Story = {};

/** Two sections only: one blend from the first colour to the second. */
export const TwoSections: Story = {
  args: {
    sections: [section("spring", "#ffe4e6", "벚꽃 라테"), section("winter", "#e0f2fe", "유자차")],
  },
};
