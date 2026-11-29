import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChartBrushing } from "@/shared/ui/patterns/chart-brushing/ChartBrushing";

const labels = Array.from({ length: 30 }, (_, index) => `${index + 1}일`);
const values = labels.map((_, index) => 80 + ((index * 37) % 60) + (index % 7 === 5 ? 50 : 0));

const meta = {
  title: "Patterns/Data Viz/Chart Brushing",
  component: ChartBrushing,
  args: {
    title: "11월 매출",
    labels,
    values,
    range: null,
    onRangeChange: () => {},
    startLabel: "시작일",
    endLabel: "종료일",
    clearLabel: "전체 보기",
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ChartBrushing>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WholePeriod: Story = {};
export const Brushed: Story = { args: { range: [9, 15] } };
