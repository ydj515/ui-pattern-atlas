import type { Meta, StoryObj } from "@storybook/react-vite";
import { ChartBrushingDemo } from "@/entities/pattern/catalog/chart-brushing/ChartBrushingDemo";

const meta = {
  title: "Patterns/data-viz/Chart Brushing",
  component: ChartBrushingDemo,
} satisfies Meta<typeof ChartBrushingDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const SelectedInterval: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByLabelText("시작일"), "10");
    await userEvent.selectOptions(canvas.getByLabelText("종료일"), "16");
  },
};
