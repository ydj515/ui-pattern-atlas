import type { Meta, StoryObj } from "@storybook/react-vite";

import { SearchThisArea } from "@/shared/ui/patterns/search-this-area/SearchThisArea";

const meta = {
  title: "Patterns/Search/Search This Area",
  component: SearchThisArea,
  args: {
    world: { width: 640, height: 150 },
    view: { width: 300, height: 150 },
    listings: [
      { id: "s1", name: "성수 스테이", price: "9.8만", x: 60, y: 45 },
      { id: "s2", name: "뚝섬 게스트하우스", price: "6.4만", x: 150, y: 70 },
      { id: "f1", name: "서울숲 하우스", price: "11.2만", x: 330, y: 50 },
    ],
    labels: {
      map: "숙소 지도",
      searchHere: "이 지역 검색",
      results: "검색 결과",
      count: (count: number) => `이 지역 숙소 ${count}개`,
    },
  },
  argTypes: { background: { control: false } },
  decorators: [(Story) => <div className="w-[300px]">{Story()}</div>],
} satisfies Meta<typeof SearchThisArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstSearch: Story = {};
export const Empty: Story = { args: { listings: [] } };
