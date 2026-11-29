import type { Meta, StoryObj } from "@storybook/react-vite";

import { InlineAiCommand } from "@/shared/ui/patterns/inline-ai/InlineAi";

const ACTIONS = [
  { id: "polish", label: "문장 다듬기" },
  { id: "shorten", label: "한 줄 요약" },
];

const meta = {
  title: "Patterns/AI/Inline AI",
  component: InlineAiCommand,
  args: {
    open: false,
    actions: ACTIONS,
    onOpen: () => {},
    onSelect: () => {},
    onApply: () => {},
    onCancel: () => {},
  },
} satisfies Meta<typeof InlineAiCommand>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const MenuOpen: Story = { args: { open: true } };
export const SuggestionPreview: Story = {
  args: { open: true, preview: "내일 회의 자료를 미리 공유해 주세요." },
};
