import type { Meta, StoryObj } from "@storybook/react-vite";

import { CrossFilter } from "@/shared/ui/patterns/cross-filtering/CrossFilter";

const won = (value: number) => `${Math.round(value / 10000).toLocaleString("ko-KR")}만 원`;

const meta = {
  title: "Patterns/Data Viz/Cross-filtering",
  component: CrossFilter,
  args: {
    categories: [
      {
        label: "연남",
        value: 4590000,
        count: 588,
        trend: [1600000, 1300000, 1690000],
        breakdown: [2111400, 826200, 1652400],
      },
      {
        label: "성수",
        value: 5940000,
        count: 861,
        trend: [2700000, 1900000, 1340000],
        breakdown: [3920400, 1188000, 831600],
      },
      {
        label: "망원",
        value: 2960000,
        count: 352,
        trend: [1020000, 750000, 1190000],
        breakdown: [1006400, 414400, 1539200],
      },
    ],
    trendLabels: ["오전", "오후", "저녁"],
    breakdownLabels: ["커피", "음료", "디저트"],
    selected: null,
    onSelectedChange: () => {},
    labels: {
      categories: "매장별 매출",
      value: "매출",
      count: "주문",
      average: "객단가",
      trend: "시간대별 매출",
      breakdown: "메뉴별 비중",
      clear: "전체 보기",
      status: (store, share) =>
        store ? `${store} 매장만 보는 중 · 전체 매출의 ${Math.round(share * 100)}%` : "전체 매장",
    },
    format: won,
    formatCount: (count) => `${count.toLocaleString("ko-KR")}건`,
    formatAverage: (value) => `${Math.round(value).toLocaleString("ko-KR")}원`,
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof CrossFilter>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllCategories: Story = {};
export const Filtered: Story = { args: { selected: "성수" } };
