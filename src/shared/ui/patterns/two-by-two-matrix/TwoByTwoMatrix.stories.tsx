import type { Meta, StoryObj } from "@storybook/react-vite";

import { TwoByTwoMatrix } from "@/shared/ui/patterns/two-by-two-matrix/TwoByTwoMatrix";

const meta = {
  title: "Patterns/Diagram/2×2 Matrix",
  component: TwoByTwoMatrix,
  args: {
    title: "다음 분기 개선 과제",
    xAxis: { name: "노력", low: "적음", high: "많음" },
    yAxis: { name: "영향도", low: "낮음", high: "높음" },
    quadrants: {
      "top-left": "바로 하기",
      "top-right": "계획하기",
      "bottom-left": "틈틈이",
      "bottom-right": "미루기",
    },
    highlight: "top-left",
    items: [
      { id: "payment", label: "결제 오류 수정" },
      { id: "search", label: "검색 속도 개선" },
      { id: "icon", label: "앱 아이콘 교체" },
      { id: "dark", label: "다크 모드" },
      { id: "mute", label: "알림 끄기 설정" },
    ],
    placement: {
      payment: "top-left",
      search: "top-right",
      icon: "bottom-left",
      dark: "bottom-right",
      mute: "bottom-right",
    },
    onMove: () => {},
    moveHint: "방향키로 다른 칸에 옮깁니다",
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof TwoByTwoMatrix>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sorted: Story = {};
export const OneQuadrantFull: Story = {
  args: {
    placement: {
      payment: "top-left",
      search: "top-left",
      icon: "top-left",
      dark: "bottom-right",
      mute: "top-left",
    },
  },
};
