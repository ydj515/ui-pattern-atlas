import type { Meta, StoryObj } from "@storybook/react-vite";

import { Minimap } from "@/shared/ui/patterns/minimap/Minimap";

const meta = {
  title: "Patterns/Navigation/Minimap",
  component: Minimap,
  args: {
    canvasSize: { width: 900, height: 560 },
    viewSize: { width: 320, height: 200 },
    nodes: [
      { id: "cart", label: "장바구니", x: 40, y: 60, width: 120, height: 44 },
      { id: "pay", label: "결제", x: 400, y: 60, width: 120, height: 44 },
      { id: "refund", label: "환불 처리", x: 520, y: 400, width: 140, height: 44 },
    ],
    edges: [
      ["cart", "pay"],
      ["pay", "refund"],
    ],
    initialZoom: 0.6,
    labels: {
      canvas: "주문 흐름도",
      minimap: "미니맵",
      viewport: "보이는 영역. 화살표 키로 이동",
      zoomIn: "확대",
      zoomOut: "축소",
    },
  },
} satisfies Meta<typeof Minimap>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};
export const ZoomedIn: Story = { args: { initialZoom: 1 } };
