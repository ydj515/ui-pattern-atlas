import type { Meta, StoryObj } from "@storybook/react-vite";

import { OverflowTabs } from "@/shared/ui/patterns/overflow-tabs/OverflowTabs";

const meta = {
  title: "Patterns/Disclosure/Overflow Tabs",
  component: OverflowTabs,
  args: {
    label: "문서 메뉴",
    tabs: [
      { id: "overview", label: "개요" },
      { id: "comments", label: "댓글" },
      { id: "files", label: "파일" },
      { id: "activity", label: "활동 기록" },
      { id: "settings", label: "설정" },
    ],
    selected: "overview",
    onSelect: () => {},
    moreLabel: "더 보기",
    moreSelectedLabel: (tab: string) => `더 보기, ${tab} 선택됨`,
    children: <p className="text-sm">탭 내용</p>,
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof OverflowTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wide: Story = { decorators: [(Story) => <div className="w-96">{Story()}</div>] };
export const Narrow: Story = { decorators: [(Story) => <div className="w-56">{Story()}</div>] };
export const SelectedInOverflow: Story = {
  args: { selected: "activity" },
  decorators: [(Story) => <div className="w-56">{Story()}</div>],
};
