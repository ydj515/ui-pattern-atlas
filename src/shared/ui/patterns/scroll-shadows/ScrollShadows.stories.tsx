import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollShadows } from "@/shared/ui/patterns/scroll-shadows/ScrollShadows";

const items = [
  "연말 휴무 일정 안내",
  "사내 카페 메뉴 변경",
  "보안 교육 신청 마감",
  "주차장 도색 공사",
];

const meta = {
  title: "Patterns/Navigation/Scroll Shadows",
  component: ScrollShadows,
  args: {
    label: "이번 주 공지",
    heightClass: "h-28",
    children: (
      <ul className="divide-y divide-slate-100">
        {[...items, ...items].map((item, index) => (
          <li key={index} className="px-4 py-3 text-sm">
            {item}
          </li>
        ))}
      </ul>
    ),
  },
  argTypes: { children: { control: false } },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof ScrollShadows>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overflowing: Story = {};
export const FitsWithoutShadows: Story = {
  args: {
    heightClass: "h-auto",
    children: <p className="px-4 py-3 text-sm">공지가 1개 있어요.</p>,
  },
};
