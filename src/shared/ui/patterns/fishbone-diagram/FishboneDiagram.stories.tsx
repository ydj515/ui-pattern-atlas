import type { Meta, StoryObj } from "@storybook/react-vite";

import { FishboneDiagram } from "@/shared/ui/patterns/fishbone-diagram/FishboneDiagram";

const meta = {
  title: "Patterns/Diagram/Fishbone Diagram",
  component: FishboneDiagram,
  args: {
    problem: "주말 픽업 대기 25분",
    categories: [
      { id: "people", label: "사람", causes: ["주말 인원 2명 부족", "신입 교육 미완료"] },
      { id: "method", label: "방법", causes: ["배달 주문 먼저 처리", "주문표 손으로 작성"] },
      { id: "machine", label: "설비", causes: ["그라인더 1대뿐", "주문 알림음 작음"] },
      { id: "material", label: "재료", causes: ["오후 우유 품절", "컵 뚜껑 재고 부족"] },
    ],
    categoriesLabel: "원인 범주",
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof FishboneDiagram>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstCategory: Story = {};
export const MachineSelected: Story = { args: { defaultCategory: "machine" } };
export const ThreeCauses: Story = {
  args: {
    problem: "앱 리뷰 별점 하락",
    categories: [
      { id: "app", label: "앱", causes: ["로그인 자주 풀림", "검색 느림", "알림 과다"] },
      { id: "service", label: "서비스", causes: ["배송 지연", "환불 늦음"] },
    ],
  },
};
