import type { Meta, StoryObj } from "@storybook/react-vite";

import { SplitBill } from "@/shared/ui/patterns/split-bill/SplitBill";

const meta = {
  title: "Patterns/Checkout/Split Bill",
  component: SplitBill,
  args: {
    total: 50000,
    people: ["나", "민지", "도윤"],
    labels: {
      people: "나눌 사람",
      balanced: "합계가 맞아요",
      remaining: (amount: string) => `남은 금액 ${amount}`,
      over: (amount: string) => `${amount} 초과`,
      resplit: "나머지 다시 나누기",
      request: "정산 요청 보내기",
      edited: "수정함",
    },
  },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof SplitBill>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ThreePeople: Story = {};
export const FourPeople: Story = {
  args: { total: 100000, people: ["나", "민지", "도윤", "서연"] },
};
