import type { Meta, StoryObj } from "@storybook/react-vite";
import { RepeatableFieldsDemo } from "@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsDemo";

const meta = {
  title: "Patterns/text-input/Repeatable Fields",
  component: RepeatableFieldsDemo,
} satisfies Meta<typeof RepeatableFieldsDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const AdditionalItem: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "품목 추가" }));
  },
};
