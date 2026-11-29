import type { Meta, StoryObj } from "@storybook/react-vite";

import { ContextPillBar } from "@/shared/ui/patterns/context-pills/ContextPills";

const ITEMS = [
  { id: "spec", label: "기획서.md", kind: "file" as const },
  { id: "rules", label: "디자인 규칙", kind: "file" as const },
  { id: "memory", label: "이전 대화 기억", kind: "memory" as const },
];

const meta = {
  title: "Patterns/AI/Context Pills",
  component: ContextPillBar,
  args: { items: ITEMS, onRemove: () => {}, onRestore: () => {} },
} satisfies Meta<typeof ContextPillBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithRestore: Story = { args: { items: ITEMS.slice(0, 2), hasRemoved: true } };
