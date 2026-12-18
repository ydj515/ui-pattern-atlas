import type { Meta, StoryObj } from "@storybook/react-vite";

import { WhatIfSlider } from "@/shared/ui/patterns/what-if-slider/WhatIfSlider";

const manwon = (amount: number) => `${Math.round(amount / 10000).toLocaleString("ko-KR")}만 원`;

const meta = {
  title: "Patterns/Data Viz/What-if Slider",
  component: WhatIfSlider,
  args: {
    title: "다음 달 매출 예상",
    assumptions: [
      {
        id: "orders",
        label: "하루 주문",
        min: 80,
        max: 180,
        step: 5,
        baseline: 120,
        format: (value) => `${value}건`,
      },
      {
        id: "price",
        label: "객단가",
        min: 5000,
        max: 9000,
        step: 100,
        baseline: 7000,
        format: (value) => `${value.toLocaleString("ko-KR")}원`,
      },
    ],
    compute: (values) => (values.orders ?? 0) * (values.price ?? 0) * 30,
    format: manwon,
    labels: {
      baseline: "지금 그대로",
      scenario: "바꾼 가정",
      reset: "되돌리기",
      status: (_values, scenario, baseline) => `지금보다 ${manwon(scenario - baseline)} 차이`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof WhatIfSlider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Baseline: Story = {};
export const OneAssumption: Story = {
  args: {
    title: "할인 행사 매출 예상",
    assumptions: [
      {
        id: "discount",
        label: "할인율",
        min: 0,
        max: 30,
        step: 5,
        baseline: 10,
        format: (value) => `${value}%`,
      },
    ],
    compute: (values) => 25200000 * (1 - (values.discount ?? 0) / 100) * 1.2,
  },
};
