import type { Meta, StoryObj } from "@storybook/react-vite";
import { ColumnMappingDemo } from "@/entities/pattern/catalog/column-mapping/ColumnMappingDemo";

const meta = {
  title: "Patterns/list-table/Column Mapping",
  component: ColumnMappingDemo,
} satisfies Meta<typeof ColumnMappingDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const Mapped: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox"), "연락처");
  },
};
