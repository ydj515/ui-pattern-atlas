import type { Meta, StoryObj } from "@storybook/react-vite";

import { PickupStoreFinder } from "@/shared/ui/patterns/pickup-store-finder/PickupStoreFinder";

const meta = {
  title: "Patterns/Checkout/Pickup Store Finder",
  component: PickupStoreFinder,
  args: {
    items: [
      { id: "tumbler", name: "텀블러", quantity: 1 },
      { id: "mug", name: "머그컵", quantity: 1 },
    ],
    stores: [
      { id: "seongsu", name: "성수점", x: 30, y: 35, stock: { tumbler: 3, mug: 1 } },
      { id: "konkuk", name: "건대점", x: 75, y: 30, stock: { tumbler: 2, mug: 4 } },
    ],
    initialStoreId: "seongsu",
    labels: {
      cart: "장바구니",
      map: "픽업 매장 지도",
      stores: "픽업 매장",
      allAvailable: "모두 픽업 가능",
      shortage: (item: string, missing: number) => `${item} ${missing}개 부족`,
      increase: (item: string) => `${item} 수량 늘리기`,
      decrease: (item: string) => `${item} 수량 줄이기`,
      status: (store: string, reasons: readonly string[]) =>
        reasons.length === 0 ? `${store}에서 픽업해요` : `${store}: ${reasons.join(", ")}`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof PickupStoreFinder>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllInStock: Story = {};
export const ChosenStoreShort: Story = {
  args: {
    items: [
      { id: "tumbler", name: "텀블러", quantity: 1 },
      { id: "mug", name: "머그컵", quantity: 2 },
    ],
  },
};
