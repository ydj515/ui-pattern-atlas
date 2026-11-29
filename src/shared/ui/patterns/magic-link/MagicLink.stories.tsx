import type { Meta, StoryObj } from "@storybook/react-vite";

import { MagicLinkForm } from "@/shared/ui/patterns/magic-link/MagicLink";

const meta = {
  title: "Patterns/Auth/Magic Link",
  component: MagicLinkForm,
  args: {
    email: "sky@example.com",
    sent: false,
    onEmailChange: () => {},
    onSubmit: () => {},
    onChangeEmail: () => {},
  },
} satisfies Meta<typeof MagicLinkForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const InputStep: Story = {};
export const ValidationError: Story = {
  args: { email: "", error: "이메일 주소를 입력해 주세요." },
};
export const LinkSent: Story = { args: { sent: true } };
