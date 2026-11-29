import type { Meta, StoryObj } from "@storybook/react-vite";

import { SeatMap } from "@/shared/ui/patterns/seat-map/SeatMap";

const meta = {
  title: "Patterns/Special Input/Seat Map",
  component: SeatMap,
  args: {
    rows: ["A", "B", "C", "D", "E"],
    seatsPerRow: 8,
    aisleAfter: 4,
    booked: ["A1", "A2", "B4", "B5", "C1", "C2", "D5", "E4"],
    maxSelected: 4,
    onChange: () => {},
    labels: {
      map: "좌석 배치도",
      screen: "스크린",
      available: "선택 가능",
      selected: "선택함",
      booked: "예매됨",
    },
  },
} satisfies Meta<typeof SeatMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const MostlyBooked: Story = {
  args: {
    booked: ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "B1", "B2", "B3", "B4", "C5", "C6"],
  },
};
export const NoAisle: Story = { args: { aisleAfter: undefined, rows: ["A", "B", "C"] } };
