import type { Meta, StoryObj } from "@storybook/react-vite";

import { PasskeySignIn } from "@/shared/ui/patterns/passkey-login/PasskeyLogin";

const meta = {
  title: "Patterns/Auth/Passkey Login",
  component: PasskeySignIn,
  args: {
    accountHint: "sky@example.com",
    status: "idle",
    onAuthenticate: () => {},
    onFallback: () => {},
    onReset: () => {},
  },
} satisfies Meta<typeof PasskeySignIn>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Idle: Story = {};
export const Verifying: Story = { args: { status: "verifying" } };
export const Authenticated: Story = { args: { status: "authenticated" } };
