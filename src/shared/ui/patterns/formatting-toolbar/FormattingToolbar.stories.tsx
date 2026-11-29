import type { Meta, StoryObj } from "@storybook/react-vite";

import { FormattingToolbar } from "@/shared/ui/patterns/formatting-toolbar/FormattingToolbar";

const meta = {
  title: "Patterns/Text Input/Floating Formatting Toolbar",
  component: FormattingToolbar,
  args: { active: { bold: false, italic: false, code: false }, onToggle: () => {} },
} satisfies Meta<typeof FormattingToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const BoldActive: Story = {
  args: { active: { bold: true, italic: false, code: false } },
};
