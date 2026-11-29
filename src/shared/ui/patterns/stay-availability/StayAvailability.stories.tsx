import type { Meta, StoryObj } from "@storybook/react-vite";

import { StayAvailability } from "@/shared/ui/patterns/stay-availability/StayAvailability";

const weekdays = ["월", "화", "수", "목", "금", "토", "일"];

const meta = {
  title: "Patterns/Special Input/Stay Availability",
  component: StayAvailability,
  args: {
    nights: Array.from({ length: 14 }, (_, index) => ({
      date: `2026-12-${String(7 + index).padStart(2, "0")}`,
      soldOut: index === 5 || index === 12,
    })),
    labels: {
      weekdays,
      soldOut: "매진",
      checkIn: "체크인",
      checkOut: "체크아웃",
      reset: "다시 고르기",
      dayName: (night: { date: string }) => night.date,
      status: (range: { checkIn: number; checkOut: number | null } | null) =>
        range === null ? "체크인 날짜를 고르세요" : "체크아웃 날짜를 고르세요",
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof StayAvailability>;

export default meta;
type Story = StoryObj<typeof meta>;

export const ChooseCheckIn: Story = {};
export const FridayCheckIn: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "2026-12-11" }));
  },
};
