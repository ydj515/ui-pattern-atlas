import type { Meta, StoryObj } from "@storybook/react-vite";

import { ActiveSessionList } from "@/shared/ui/patterns/active-sessions/ActiveSessions";

const SESSIONS = [
  { id: "mac", device: "MacBook Pro", location: "서울", lastActive: "지금 사용 중", current: true },
  { id: "iphone", device: "iPhone 16", location: "서울", lastActive: "12분 전" },
  { id: "win", device: "Windows PC", location: "부산", lastActive: "어제" },
];

const meta = {
  title: "Patterns/Auth/Active Sessions",
  component: ActiveSessionList,
  args: { sessions: SESSIONS, onSignOut: () => {}, onSignOutOthers: () => {} },
} satisfies Meta<typeof ActiveSessionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const MultipleDevices: Story = {};
export const CurrentDeviceOnly: Story = { args: { sessions: [SESSIONS[0]!] } };
