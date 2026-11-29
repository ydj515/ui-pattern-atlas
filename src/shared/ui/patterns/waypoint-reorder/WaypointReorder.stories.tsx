import type { Meta, StoryObj } from "@storybook/react-vite";

import { WaypointReorder } from "@/shared/ui/patterns/waypoint-reorder/WaypointReorder";

const meta = {
  title: "Patterns/List and Table/Waypoint Reorder",
  component: WaypointReorder,
  args: {
    stops: [
      { id: "stay", name: "숙소", x: 20, y: 125 },
      { id: "cafe", name: "카페", x: 40, y: 40 },
      { id: "museum", name: "미술관", x: 110, y: 60 },
      { id: "dinner", name: "식당", x: 100, y: 130 },
    ],
    mapSize: { width: 130, height: 150 },
    minutesBetween: (from: { x: number; y: number }, to: { x: number; y: number }) =>
      Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 6),
    initialSelectedId: "cafe",
    labels: {
      map: "일정 지도",
      list: "방문 순서",
      handle: (name: string) => `${name} 순서 바꾸기`,
      leg: (minutes: number) => `도보 ${minutes}분`,
      total: (minutes: number) => `총 도보 ${minutes}분`,
    },
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof WaypointReorder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const CafeSelected: Story = {};
export const NothingSelected: Story = { args: { initialSelectedId: undefined } };
