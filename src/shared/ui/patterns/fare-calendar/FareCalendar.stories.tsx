import type { Meta, StoryObj } from "@storybook/react-vite";

import { FareCalendar } from "@/shared/ui/patterns/fare-calendar/FareCalendar";

const fares = [9.2, 7.9, 7.6, 9.8, 12.8, 8.4, 11.2, 8.8, 6.9, 7.4, 9.6, 13.5, null, 12.0];

const meta = {
  title: "Patterns/Special Input/Fare Calendar",
  component: FareCalendar,
  args: {
    days: fares.map((fare, index) => ({
      date: `2026-12-${String(7 + index).padStart(2, "0")}`,
      price: fare === null ? null : Math.round(fare * 10000),
    })),
    selected: null,
    onSelect: () => {},
    labels: {
      weekdays: ["월", "화", "수", "목", "금", "토", "일"],
      previous: "이전 주",
      next: "다음 주",
      lowest: "최저",
      soldOut: "매진",
      shortPrice: (price: number) => `${(price / 10000).toFixed(1)}만`,
      dayName: (day: { date: string; price: number | null }) =>
        `${day.date}, ${day.price ?? "매진"}`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof FareCalendar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NothingSelected: Story = {};
export const SaturdaySelected: Story = { args: { selected: "2026-12-12" } };
