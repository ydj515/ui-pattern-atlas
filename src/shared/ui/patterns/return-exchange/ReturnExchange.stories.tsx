import type { Meta, StoryObj } from "@storybook/react-vite";

import { ReturnExchange } from "@/shared/ui/patterns/return-exchange/ReturnExchange";

const meta = {
  title: "Patterns/Checkout/Return and Exchange",
  component: ReturnExchange,
  args: {
    items: [
      { id: "shoes", name: "러닝화", option: "270", price: 129000, options: ["260", "270", "280"] },
      { id: "cap", name: "러닝 캡", price: 29000 },
    ],
    reasons: [
      { id: "size", label: "사이즈가 맞지 않아요", payer: "customer" },
      { id: "defect", label: "상품에 문제가 있어요", payer: "seller" },
    ],
    fees: { exchange: 6000, return: 3000 },
    labels: {
      items: "주문 상품",
      mode: "처리 방법",
      exchange: "교환",
      return: "반품",
      reason: "사유 선택",
      choose: "사이즈",
      newOption: (item) => `${item} 교환할 사이즈`,
      summary: ({ count, reason, fee }) =>
        count === 0
          ? "상품을 고르세요"
          : reason
            ? `배송비 ${fee.toLocaleString("ko-KR")}원`
            : "사유를 고르세요",
      submit: ({ count }) => `신청 · ${count}개`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ReturnExchange>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
