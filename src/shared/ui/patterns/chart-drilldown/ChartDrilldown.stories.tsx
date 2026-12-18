import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChartDrilldown } from "@/shared/ui/patterns/chart-drilldown/ChartDrilldown";

const meta = {
  title: "Patterns/Data Viz/Chart Drilldown",
  component: ChartDrilldown,
  args: {
    root: {
      label: "전체 지역",
      value: 1240,
      childrenTitle: "지역별 매출",
      children: [
        {
          label: "서울",
          value: 820,
          childrenTitle: "구별 매출",
          children: [
            { label: "마포구", value: 460 },
            { label: "성동구", value: 360 },
          ],
        },
        { label: "경기", value: 420 },
      ],
    },
    format: (value) => `${value.toLocaleString("ko-KR")}만 원`,
    labels: {
      path: "단계",
      open: (node) => `${node.childrenTitle ?? ""} 보기`,
      status: (path, node) => `${path.join(" › ")} · ${node.childrenTitle ?? ""}`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ChartDrilldown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TopLevel: Story = {};
export const LeafLevel: Story = {
  args: {
    root: {
      label: "서울",
      value: 820,
      childrenTitle: "구별 매출",
      children: [
        { label: "마포구", value: 460 },
        { label: "성동구", value: 360 },
      ],
    },
  },
};
