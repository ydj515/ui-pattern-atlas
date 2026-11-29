import type { Meta, StoryObj } from "@storybook/react-vite";

import { SkipLink } from "@/shared/ui/patterns/skip-link/SkipLink";

const meta = {
  title: "Patterns/Navigation/Skip Link",
  component: SkipLink,
  args: { href: "#main-content", alwaysVisible: true },
} satisfies Meta<typeof SkipLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VisibleOnFocus: Story = {};
export const ScreenReaderOnlyUntilFocused: Story = { args: { alwaysVisible: false } };
