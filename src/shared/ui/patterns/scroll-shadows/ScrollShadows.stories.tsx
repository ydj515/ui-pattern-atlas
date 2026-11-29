import type { Meta, StoryObj } from "@storybook/react-vite";
import { ScrollShadowsDemo } from "@/entities/pattern/catalog/scroll-shadows/ScrollShadowsDemo";

const meta = {
  title: "Patterns/navigation/Scroll Shadows",
  component: ScrollShadowsDemo,
} satisfies Meta<typeof ScrollShadowsDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const AtEnd: Story = {
  play: async ({ canvas }) => {
    const region = canvas.getByRole("region", { name: "회의 안건" });
    region.scrollTop = region.scrollHeight;
  },
};
