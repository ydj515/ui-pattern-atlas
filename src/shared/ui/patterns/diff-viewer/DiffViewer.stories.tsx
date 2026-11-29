import type { Meta, StoryObj } from "@storybook/react-vite";

import { DiffViewer } from "@/shared/ui/patterns/diff-viewer/DiffViewer";

const LINES = [
  { id: "1", kind: "context" as const, text: "배송비 기준 안내" },
  { id: "2", kind: "removed" as const, text: "50,000원 이상 무료배송" },
  { id: "3", kind: "added" as const, text: "30,000원 이상 무료배송" },
];

const meta = {
  title: "Patterns/List & Table/Diff Viewer",
  component: DiffViewer,
  args: { fileName: "shipping-policy.md", lines: LINES, changedOnly: false },
} satisfies Meta<typeof DiffViewer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullDiff: Story = {};
export const ChangedOnly: Story = { args: { changedOnly: true } };
