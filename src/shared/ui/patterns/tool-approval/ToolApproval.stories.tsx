import type { Meta, StoryObj } from "@storybook/react-vite";

import { ToolApprovalCard } from "@/shared/ui/patterns/tool-approval/ToolApproval";

const meta = {
  title: "Patterns/AI/Tool Approval",
  component: ToolApprovalCard,
  args: {
    actionName: "메일 보내기",
    target: "팀 전체 (12명)",
    summary: "주간 회의록 초안 발송",
    status: "pending",
    onApprove: () => {},
    onReject: () => {},
    onReset: () => {},
  },
} satisfies Meta<typeof ToolApprovalCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Pending: Story = {};
export const Approved: Story = { args: { status: "approved" } };
export const Rejected: Story = { args: { status: "rejected" } };
