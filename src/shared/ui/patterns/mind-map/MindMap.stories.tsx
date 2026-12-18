import type { Meta, StoryObj } from "@storybook/react-vite";

import { MindMap } from "@/shared/ui/patterns/mind-map/MindMap";

const meta = {
  title: "Patterns/Diagram/Mind Map",
  component: MindMap,
  args: {
    topic: "성수 팝업 기획",
    branches: [
      { id: "place", label: "장소", ideas: ["연무장길 1층", "40평 단독 매장"] },
      { id: "dates", label: "일정", ideas: ["12월 6일 오픈", "2주 운영"] },
      { id: "promo", label: "홍보", ideas: ["사전 예약 300명", "방문 굿즈 증정"] },
      { id: "budget", label: "예산", ideas: ["임대 900만 원", "제작 300만 원"] },
    ],
    expandAllLabel: "모두 펼치기",
    collapseAllLabel: "모두 접기",
    hiddenCount: (count: number) => `+${count}`,
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof MindMap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unfolded: Story = {};
export const SomeFolded: Story = { args: { defaultFolded: ["place", "promo"] } };
export const AllFolded: Story = {
  args: { defaultFolded: ["place", "dates", "promo", "budget"] },
};
