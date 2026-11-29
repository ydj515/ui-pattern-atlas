import type { Meta, StoryObj } from "@storybook/react-vite";

import { NavigationRail } from "@/shared/ui/patterns/navigation-rail/NavigationRail";

const ITEMS = [
  { id: "home", label: "홈" },
  { id: "inbox", label: "받은함", badge: 2 },
  { id: "files", label: "문서" },
];

const meta = {
  title: "Patterns/Navigation/Navigation Rail",
  component: NavigationRail,
  args: { items: ITEMS, activeId: "home", onSelect: () => {} },
} satisfies Meta<typeof NavigationRail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const InboxSelected: Story = { args: { activeId: "inbox" } };
