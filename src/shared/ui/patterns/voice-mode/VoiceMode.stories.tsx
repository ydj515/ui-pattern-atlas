import type { Meta, StoryObj } from "@storybook/react-vite";

import { VoiceModePanel } from "@/shared/ui/patterns/voice-mode/VoiceMode";

const meta = {
  title: "Patterns/AI/Voice Mode",
  component: VoiceModePanel,
  args: { phase: "idle", onStart: () => {}, onStop: () => {} },
} satisfies Meta<typeof VoiceModePanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = {};
export const Listening: Story = {
  args: { phase: "listening", transcript: "내일 서울 날씨 알려 줘" },
};
export const Speaking: Story = {
  args: { phase: "speaking", reply: "내일은 맑고 최고 18도예요." },
};
