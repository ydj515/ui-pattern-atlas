import type { Meta, StoryObj } from "@storybook/react-vite";

import { DataBarTable } from "@/shared/ui/patterns/in-cell-data-bars/DataBarTable";

interface Branch {
  readonly name: string;
  readonly sales: number;
  readonly change: number;
}

const meta = {
  title: "Patterns/Lists and Tables/In-cell Data Bars",
  component: DataBarTable<Branch>,
  args: {
    caption: "지점별 매출(단위: 만 원)",
    rowHeader: "지점",
    rows: [
      { name: "연남", sales: 14700, change: 18 },
      { name: "합정", sales: 12170, change: -4 },
      { name: "성수", sales: 19740, change: 24 },
    ],
    rowName: (branch: Branch) => branch.name,
    columns: [
      {
        key: "sales",
        label: "연간 매출",
        value: (branch: Branch) => branch.sales,
        format: (value: number) => value.toLocaleString("ko-KR"),
        bar: "magnitude",
      },
      {
        key: "change",
        label: "전년 대비",
        value: (branch: Branch) => branch.change,
        format: (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value)}%`,
        bar: "diverging",
      },
    ],
    labels: {
      sortBy: (label: string) => `${label} 기준 정렬`,
      sorted: (label: string, direction: string) =>
        `${label} ${direction === "descending" ? "높은" : "낮은"} 순`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof DataBarTable<Branch>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unsorted: Story = {};
export const BySales: Story = { args: { defaultSort: { key: "sales", direction: "descending" } } };
export const ByChangeAscending: Story = {
  args: { defaultSort: { key: "change", direction: "ascending" } },
};
