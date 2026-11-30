import type { Meta, StoryObj } from "@storybook/react-vite";

import { SubscribeAndSave } from "@/shared/ui/patterns/subscribe-and-save/SubscribeAndSave";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const meta = {
  title: "Patterns/Checkout/Subscribe and Save",
  component: SubscribeAndSave,
  args: {
    price: 18000,
    discountRate: 10,
    intervals: [1, 2, 4],
    initialWeeks: 2,
    firstDelivery: "2026-12-03",
    labels: {
      once: "한 번 구매",
      subscribe: "정기 배송",
      discount: (rate) => `${rate}% 할인`,
      every: "배송 주기",
      weeks: (weeks) => `${weeks}주`,
      dateText: ({ month, day, weekday }) => `${month}월 ${day}일 (${WEEKDAYS[weekday]})`,
      schedule: (dates) => `다음 배송 ${dates.join(", ")}`,
      perFourWeeks: (total) => `4주에 ${total}`,
      terms: "배송 3일 전까지 건너뛰거나 해지할 수 있어요",
      buyOnce: (price) => `구매하기 · ${price}`,
      start: (price) => `정기 배송 시작 · ${price}`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof SubscribeAndSave>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Subscribed: Story = { args: { initialSubscribed: true, initialWeeks: 1 } };
