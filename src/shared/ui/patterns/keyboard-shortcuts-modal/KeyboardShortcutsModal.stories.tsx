import type { Meta, StoryObj } from "@storybook/react-vite";

import { KeyboardShortcutsModal } from "@/shared/ui/patterns/keyboard-shortcuts-modal/KeyboardShortcutsModal";

const SHORTCUTS = [
  { keys: ["⌘", "K"], description: "빠른 검색" },
  { keys: ["N"], description: "새 문서 만들기" },
  { keys: ["?"], description: "단축키 보기" },
];

const meta = {
  title: "Patterns/Overlay/Keyboard Shortcuts Modal",
  component: KeyboardShortcutsModal,
  args: { open: true, shortcuts: SHORTCUTS, onClose: () => {} },
} satisfies Meta<typeof KeyboardShortcutsModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
export const CompactList: Story = { args: { shortcuts: SHORTCUTS.slice(0, 2) } };
