import type { Meta, StoryObj } from "@storybook/react-vite";

import { ProductVariantSelector } from "@/shared/ui/patterns/product-variant-selector/ProductVariantSelector";

const meta = {
  title: "Patterns/Checkout/Product Variant Selector",
  component: ProductVariantSelector,
  args: {
    colors: [
      { id: "white", label: "흰색", swatch: "bg-white" },
      { id: "black", label: "검정", swatch: "bg-slate-900" },
    ],
    sizes: ["250", "260", "270", "280"],
    isAvailable: (color: string, size: string) => !(color === "black" && size === "260"),
    initialColorId: "white",
    labels: {
      color: "색상",
      size: "사이즈",
      soldOut: "품절",
      buy: "구매하기",
      chooseSize: "사이즈를 고르세요",
      sizeCleared: (color: string, size: string) =>
        `${color} ${size}은 품절이라 사이즈 선택을 풀었어요`,
    },
  },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof ProductVariantSelector>;

export default meta;
type Story = StoryObj<typeof meta>;

export const White: Story = {};
export const BlackWithSoldOutSize: Story = { args: { initialColorId: "black" } };
