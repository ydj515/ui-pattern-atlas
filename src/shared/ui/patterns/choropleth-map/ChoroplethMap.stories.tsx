import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChoroplethMap } from "@/shared/ui/patterns/choropleth-map/ChoroplethMap";

const meta = {
  title: "Patterns/Data Viz/Choropleth Map",
  component: ChoroplethMap,
  args: {
    regions: [
      { id: "mapo", name: "마포구", col: 0, row: 0, value: 47 },
      { id: "junggu", name: "중구", col: 1, row: 0, value: 19 },
      { id: "seongdong", name: "성동구", col: 2, row: 0, value: 33 },
      { id: "yongsan", name: "용산구", col: 1, row: 1, value: 25 },
      { id: "seocho", name: "서초구", col: 1, row: 2, value: 52 },
      { id: "gangnam", name: "강남구", col: 2, row: 2, value: 58 },
      { id: "geumcheon", name: "금천구", col: 0, row: 2, value: null },
    ],
    breaks: [20, 30, 40, 50],
    labels: {
      title: "구별 배달 주문 (11월)",
      legend: "주문 수 구간",
      noData: "자료 없음",
      hint: "화살표 키로 구 이동",
      step: ([from, to]) => (to === null ? `${from}천 이상` : `${from}–${to}천`),
      readout: (region) =>
        region.value === null
          ? `${region.name} · 자료 없음`
          : `${region.name} · ${region.value}천 건`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ChoroplethMap>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
