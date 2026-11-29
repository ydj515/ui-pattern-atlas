import type { Meta, StoryObj } from "@storybook/react-vite";
import { ImageHotspotsDemo } from "@/entities/pattern/catalog/image-hotspots/ImageHotspotsDemo";

const meta = {
  title: "Patterns/card-gallery/Image Hotspots",
  component: ImageHotspotsDemo,
} satisfies Meta<typeof ImageHotspotsDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const SelectedPart: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "렌즈" }));
  },
};
