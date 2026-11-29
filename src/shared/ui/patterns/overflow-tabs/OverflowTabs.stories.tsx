import type { Meta, StoryObj } from "@storybook/react-vite";
import { OverflowTabsDemo } from "@/entities/pattern/catalog/overflow-tabs/OverflowTabsDemo";

const meta = {
  title: "Patterns/disclosure/Overflow Tabs",
  component: OverflowTabsDemo,
} satisfies Meta<typeof OverflowTabsDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Collapsed: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "패널 좁히기" }));
    await userEvent.selectOptions(await canvas.findByRole("combobox", { name: "더 보기" }), "3");
  },
};
