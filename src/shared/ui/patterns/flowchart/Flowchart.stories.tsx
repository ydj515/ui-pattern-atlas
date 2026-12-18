import type { Meta, StoryObj } from "@storybook/react-vite";

import { Flowchart } from "@/shared/ui/patterns/flowchart/Flowchart";

const meta = {
  title: "Patterns/Diagram/Flowchart",
  component: Flowchart,
  args: {
    title: "환불 요청 처리",
    startId: "request",
    width: 370,
    height: 196,
    nodes: [
      { id: "request", kind: "start", label: "환불 요청 접수", x: 100, y: 18, next: "days" },
      {
        id: "days",
        kind: "decision",
        label: "구매 7일 이내인가요?",
        x: 100,
        y: 70,
        yes: "opened",
        no: "exchange",
      },
      { id: "exchange", kind: "end", label: "교환만 안내", x: 295, y: 70 },
      {
        id: "opened",
        kind: "decision",
        label: "포장을 뜯었나요?",
        x: 100,
        y: 124,
        yes: "fee",
        no: "full",
      },
      { id: "fee", kind: "end", label: "배송비 차감 후 환불", x: 295, y: 124 },
      { id: "full", kind: "end", label: "전액 환불", x: 100, y: 178 },
    ],
    labels: { yes: "예", no: "아니오", restart: "처음부터", steps: "단계와 갈림길" },
    describeEnd: (label: string) => `결과: ${label}`,
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Flowchart>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstQuestion: Story = {};
export const Answered: Story = { args: { defaultAnswers: { days: true, opened: false } } };
export const ShortBranch: Story = {
  args: {
    title: "배송지 변경",
    startId: "ask",
    width: 370,
    height: 160,
    nodes: [
      { id: "ask", kind: "start", label: "배송지 변경 요청", x: 100, y: 18, next: "shipped" },
      {
        id: "shipped",
        kind: "decision",
        label: "이미 출고됐나요?",
        x: 100,
        y: 70,
        yes: "call",
        no: "change",
      },
      { id: "call", kind: "end", label: "택배사 문의 안내", x: 295, y: 70 },
      { id: "change", kind: "end", label: "바로 변경", x: 100, y: 140 },
    ],
  },
};
