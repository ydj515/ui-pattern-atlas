import type { Meta, StoryObj } from "@storybook/react-vite";

import { FillHandle } from "@/shared/ui/patterns/fill-handle/FillHandle";

const meta = {
  title: "Patterns/List and Table/Fill Handle",
  component: FillHandle,
  args: {
    caption: "주간 입고 계획",
    columns: ["1주", "2주", "3주", "4주", "5주"],
    rowLabel: "입고(박스)",
    initialValues: [2, 4, null, null, null],
    selectionEnd: 1,
    handleLabel: "채우기 핸들",
    idleMessage: "모서리 핸들을 끌어 이어서 채우세요",
    filledMessage: (filled: readonly number[]) => `${filled.length}칸에 ${filled.join(", ")} 채움`,
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof FillHandle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Series: Story = {};
export const CopySingleValue: Story = {
  args: { initialValues: [5, null, null, null, null], selectionEnd: 0 },
};
