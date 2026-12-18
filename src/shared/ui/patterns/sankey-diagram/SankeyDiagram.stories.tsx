import type { Meta, StoryObj } from "@storybook/react-vite";

import { SankeyDiagram } from "@/shared/ui/patterns/sankey-diagram/SankeyDiagram";

const labels = {
  incoming: "들어옴",
  outgoing: "나감",
  idle: "방문 1,000명",
  share: (source: string, percent: number) => `${source}의 ${percent}%`,
  table: "표로 보기",
  from: "출발",
  to: "도착",
  amount: "인원",
};

const meta = {
  title: "Patterns/Data Viz/Sankey Diagram",
  component: SankeyDiagram,
  args: {
    title: "방문 경로",
    nodes: [
      { id: "search", label: "검색", column: 0 },
      { id: "social", label: "SNS", column: 0 },
      { id: "signup", label: "가입", column: 1 },
      { id: "leave", label: "이탈", column: 1 },
    ],
    links: [
      { source: "search", target: "signup", value: 320 },
      { source: "search", target: "leave", value: 280 },
      { source: "social", target: "signup", value: 90 },
      { source: "social", target: "leave", value: 310 },
    ],
    labels,
    format: (value) => `${value.toLocaleString("ko-KR")}명`,
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof SankeyDiagram>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoStages: Story = {};
export const ThreeStages: Story = {
  args: {
    nodes: [
      { id: "search", label: "검색", column: 0 },
      { id: "social", label: "SNS", column: 0 },
      { id: "signup", label: "가입", column: 1 },
      { id: "leave", label: "이탈", column: 1 },
      { id: "paid", label: "결제", column: 2 },
      { id: "free", label: "무료 유지", column: 2 },
    ],
    links: [
      { source: "search", target: "signup", value: 320 },
      { source: "search", target: "leave", value: 280 },
      { source: "social", target: "signup", value: 90 },
      { source: "social", target: "leave", value: 310 },
      { source: "signup", target: "paid", value: 120 },
      { source: "signup", target: "free", value: 290 },
    ],
  },
};
