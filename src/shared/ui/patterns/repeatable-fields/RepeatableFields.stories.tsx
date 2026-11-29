import type { Meta, StoryObj } from "@storybook/react-vite";

import { RepeatableFields } from "@/shared/ui/patterns/repeatable-fields/RepeatableFields";

const meta = {
  title: "Patterns/Text Input/Repeatable Fields",
  component: RepeatableFields,
  args: {
    fields: [
      { key: "name", label: "품명", placeholder: "예: 노트" },
      { key: "quantity", label: "수량", type: "number", widthClass: "w-16" },
    ],
    initialRows: [
      { name: "A4 복사용지", quantity: "2" },
      { name: "볼펜", quantity: "10" },
    ],
    emptyRow: { name: "", quantity: "1" },
    maxRows: 5,
    addLabel: "품목 추가",
    removeText: "삭제",
    rowLabel: (position: number) => `품목 ${position}`,
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof RepeatableFields>;

export default meta;
type Story = StoryObj<typeof meta>;

export const TwoRows: Story = {};
export const SingleRow: Story = { args: { initialRows: [{ name: "A4 복사용지", quantity: "2" }] } };
export const AtLimit: Story = {
  args: {
    maxRows: 3,
    initialRows: [
      { name: "A4 복사용지", quantity: "2" },
      { name: "볼펜", quantity: "10" },
      { name: "노트", quantity: "1" },
    ],
  },
};
