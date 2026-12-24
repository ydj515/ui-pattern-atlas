import type { Meta, StoryObj } from "@storybook/react-vite";

import { NotificationDot } from "@/shared/ui/patterns/notification-dot/NotificationDot";

const meta = {
  title: "Patterns/Indicator/Notification Dot",
  component: NotificationDot,
  args: { show: true, className: "absolute top-1 right-1" },
  decorators: [
    (Story, { args }) => (
      <button
        type="button"
        aria-label={args.show ? "알림, 새 알림 있음" : "알림"}
        className="relative size-10 rounded-full bg-slate-100"
      >
        {Story()}
      </button>
    ),
  ],
} satisfies Meta<typeof NotificationDot>;

export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Read: Story = { args: { show: false } };
