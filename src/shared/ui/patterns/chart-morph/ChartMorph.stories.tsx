import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChartMorph } from "@/shared/ui/patterns/chart-morph/ChartMorph";

const meta = {
  title: "Patterns/Motion/Chart Morph",
  component: ChartMorph,
  args: {
    title: "성수 팝업 방문자",
    labels: ["월", "화", "수", "목", "금", "토", "일"],
    values: [180, 140, 210, 260, 390, 520, 460],
    shape: "line",
    onShapeChange: () => {},
    shapeLegend: "차트 모양",
    shapeLabels: { line: "선", bar: "막대" },
    format: (value: number) => `${value}명`,
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ChartMorph>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Line: Story = {};
export const Bar: Story = { args: { shape: "bar" } };
