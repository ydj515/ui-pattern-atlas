import type { Meta, StoryObj } from "@storybook/react-vite";

import { GroupSubtotals } from "@/shared/ui/patterns/group-subtotals/GroupSubtotals";

interface Branch {
  readonly name: string;
  readonly sales: number;
}

const meta = {
  title: "Patterns/Lists and Tables/Group Subtotals",
  component: GroupSubtotals<Branch>,
  args: {
    caption: "권역별 매출(단위: 만 원)",
    rowHeader: "지점",
    rowName: (branch: Branch) => branch.name,
    columns: [{ label: "연간", value: (branch: Branch) => branch.sales }],
    groups: [
      {
        id: "north",
        label: "강북",
        rows: [
          { name: "연남", sales: 14700 },
          { name: "성수", sales: 19740 },
        ],
      },
      { id: "south", label: "강남", rows: [{ name: "잠실", sales: 17450 }] },
    ],
    formatValue: (value: number) => value.toLocaleString("ko-KR"),
    labels: {
      subtotal: (group: { readonly label: string }) => `${group.label} 소계`,
      count: (size: number) => `${size}곳`,
      total: "전체 합계",
      collapseAll: "모두 접기",
      expandAll: "모두 펼치기",
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof GroupSubtotals<Branch>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {};
export const OneGroupCollapsed: Story = { args: { defaultCollapsed: ["north"] } };
export const SubtotalsOnly: Story = { args: { defaultCollapsed: ["north", "south"] } };
