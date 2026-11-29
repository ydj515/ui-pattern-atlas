import type { Meta, StoryObj } from "@storybook/react-vite";
import { RuleBuilderDemo } from "@/entities/pattern/catalog/rule-builder/RuleBuilderDemo";

const meta = {
  title: "Patterns/search-discovery/Rule Builder",
  component: RuleBuilderDemo,
} satisfies Meta<typeof RuleBuilderDemo>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {};
export const MatchAny: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByLabelText("서울 거주"));
    await userEvent.click(canvas.getByLabelText("최근 30일 구매"));
    await userEvent.selectOptions(canvas.getByRole("combobox"), "any");
  },
};
