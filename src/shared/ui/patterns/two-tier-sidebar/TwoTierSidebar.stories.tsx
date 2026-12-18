import type { Meta, StoryObj } from "@storybook/react-vite";

import { TwoTierSidebar } from "@/shared/ui/patterns/two-tier-sidebar/TwoTierSidebar";

const square = <span className="block size-full rounded border-2 border-current" />;

const meta = {
  title: "Patterns/Navigation/Two-tier Sidebar",
  component: TwoTierSidebar,
  args: {
    label: "가게 관리",
    sections: [
      {
        id: "orders",
        label: "주문",
        icon: square,
        links: [
          { href: "#orders", label: "전체 주문" },
          { href: "#shipping", label: "배송 준비" },
        ],
      },
      {
        id: "products",
        label: "상품",
        icon: square,
        links: [
          { href: "#products", label: "상품 목록" },
          { href: "#stock", label: "재고" },
        ],
      },
    ],
    current: "#orders",
    onNavigate: () => {},
  },
  decorators: [(Story) => <div className="flex h-64">{Story()}</div>],
} satisfies Meta<typeof TwoTierSidebar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstSection: Story = {};
export const SecondSectionPage: Story = { args: { current: "#stock" } };
