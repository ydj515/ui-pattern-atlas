import type { Meta, StoryObj } from "@storybook/react-vite";

import { TimeZoneConverter } from "@/shared/ui/patterns/time-zone-converter/TimeZoneConverter";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

const meta = {
  title: "Patterns/Special Input/Time Zone Converter",
  component: TimeZoneConverter,
  args: {
    base: { zone: "Asia/Seoul", label: "서울" },
    cities: [
      { zone: "America/New_York", label: "뉴욕" },
      { zone: "Europe/London", label: "런던" },
    ],
    initialDate: "2026-12-15",
    initialMinutes: 600,
    labels: {
      date: "날짜 (서울)",
      time: (city) => `${city} 시간`,
      dateText: (time) => `${time.month}월 ${time.day}일 (${WEEKDAYS[time.weekday]})`,
      previousDay: "전날",
      nextDay: "다음 날",
      outsideHours: "업무 시간 밖",
      gap: (hours) => (hours < 0 ? `${-hours}시간 늦음` : `${hours}시간 빠름`),
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof TimeZoneConverter>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Winter: Story = {};
export const AfterDaylightSaving: Story = {
  args: { initialDate: "2027-03-16", initialMinutes: 1380 },
};
