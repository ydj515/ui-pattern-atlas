import type { Meta, StoryObj } from "@storybook/react-vite";

import { ServiceBooking } from "@/shared/ui/patterns/service-booking/ServiceBooking";

const meta = {
  title: "Patterns/Checkout/Service Booking",
  component: ServiceBooking,
  args: {
    services: [
      { id: "cut", label: "커트", minutes: 30 },
      { id: "color", label: "염색", minutes: 90 },
    ],
    staff: [{ id: "jisu", name: "지수", serviceIds: ["cut", "color"], busy: [[900, 960]] }],
    slots: ["13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"],
    closesAt: 19 * 60,
    initial: { serviceId: "cut", staffId: "jisu", time: "14:00" },
    labels: {
      service: "시술",
      serviceOption: (service: { label: string; minutes: number }) =>
        `${service.label} ${service.minutes}분`,
      staff: "담당자",
      time: "시작 시간",
      next: "다음 가능",
      book: "예약하기",
      chooseTime: "시간을 고르세요",
      timeCleared: (time: string) => `${time}부터 시간이 비어 있지 않아요`,
      staffCleared: (name: string) => `${name} 님은 이 시술을 하지 않아요`,
    },
  },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof ServiceBooking>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CutAtTwo: Story = {};
export const ColorNeedsLongerBlock: Story = {
  args: { initial: { serviceId: "color", staffId: "jisu", time: "13:00" } },
};
