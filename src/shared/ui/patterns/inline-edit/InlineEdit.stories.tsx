import type { Meta, StoryObj } from "@storybook/react-vite";

import { InlineEdit } from "@/shared/ui/patterns/inline-edit/InlineEdit";

const meta = {
  title: "Patterns/Text Input/Inline Edit",
  component: InlineEdit,
  args: { label: "문서 제목", value: "2026 상반기 출시 계획", onSave: () => {} },
  decorators: [(Story) => <div className="w-72">{Story()}</div>],
} satisfies Meta<typeof InlineEdit>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const ShortTitle: Story = { args: { value: "회의록" } };
