import type { Meta, StoryObj } from "@storybook/react-vite";

import { SwimlaneDiagram } from "@/shared/ui/patterns/swimlane-diagram/SwimlaneDiagram";

const meta = {
  title: "Patterns/Diagram/Swimlane Diagram",
  component: SwimlaneDiagram,
  args: {
    title: "꽃다발 당일 배송",
    lanes: [
      { id: "customer", label: "고객" },
      { id: "florist", label: "꽃집" },
      { id: "rider", label: "배송 기사" },
    ],
    steps: [
      { id: "order", lane: "customer", label: "주문" },
      { id: "make", lane: "florist", label: "제작" },
      { id: "photo", lane: "customer", label: "사진 확인" },
      { id: "wrap", lane: "florist", label: "포장" },
      { id: "pickup", lane: "rider", label: "픽업" },
      { id: "deliver", lane: "rider", label: "배달" },
    ],
    labels: { prev: "이전", next: "다음", steps: "진행 순서" },
    describe: ({ index, total, lane, label, from }) =>
      `${index + 1}/${total} · ${lane} ${label}${from ? ` · ${from}에서 넘어옴` : ""}`,
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof SwimlaneDiagram>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstStep: Story = {};
export const AfterHandoffs: Story = { args: { defaultStep: 4 } };
export const TwoLanes: Story = {
  args: {
    title: "휴가 신청",
    lanes: [
      { id: "member", label: "팀원" },
      { id: "lead", label: "팀장" },
    ],
    steps: [
      { id: "ask", lane: "member", label: "신청" },
      { id: "review", lane: "lead", label: "검토" },
      { id: "approve", lane: "lead", label: "승인" },
      { id: "plan", lane: "member", label: "인수인계 작성" },
    ],
  },
};
