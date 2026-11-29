import type { Meta, StoryObj } from "@storybook/react-vite";

import { CookieConsentBanner } from "@/shared/ui/patterns/cookie-consent-banner/CookieConsentBanner";

const meta = {
  title: "Patterns/Settings/Cookie Consent Banner",
  component: CookieConsentBanner,
  args: {
    preferences: { analytics: false, marketing: false },
    customizing: false,
    onChange: () => {},
    onAcceptAll: () => {},
    onEssentialOnly: () => {},
    onSave: () => {},
    onToggleCustomize: () => {},
  },
} satisfies Meta<typeof CookieConsentBanner>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Customizing: Story = {
  args: { customizing: true, preferences: { analytics: true, marketing: false } },
};
