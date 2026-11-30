import type { Meta, StoryObj } from "@storybook/react-vite";

import { Reschedule } from "@/shared/ui/patterns/reschedule/Reschedule";

const meta = {
  title: "Patterns/Booking/Reschedule",
  component: Reschedule,
  args: {
    days: [
      { id: "fri", label: "12월 11일 (금)", short: "11 금", taken: ["13:00"] },
      { id: "sat", label: "12월 12일 (토)", short: "12 토", surcharge: 3000, taken: ["10:00"] },
    ],
    times: ["10:00", "11:00", "13:00", "15:00"],
    booking: { dayId: "fri", time: "15:00" },
    labels: {
      current: "지금 예약",
      day: "날짜",
      time: "시간",
      currentSlot: "지금",
      pick: "새 시간을 고르세요. 바꾸기 전까지 지금 예약은 그대로예요",
      change: (from, to, extra) => `${from} → ${to} · ${extra ? `+${extra}원` : "요금 그대로"}`,
      confirm: (to) => `${to}으로 변경`,
      choose: "새 시간을 고르세요",
      moved: (to) => `예약을 ${to}으로 옮겼어요`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof Reschedule>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
