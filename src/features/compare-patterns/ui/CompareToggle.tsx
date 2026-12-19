import { useCompareSelection } from "@/features/compare-patterns/model/useCompareSelection";
import { useMessages } from "@/shared/i18n/messages";
import { buttonClassName } from "@/shared/ui/primitives/Button";

/** Two columns side by side; filled when the pattern is picked. */
export function CompareIcon({ filled }: { readonly filled: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-5 shrink-0"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    >
      <rect x="2.75" y="3.75" width="5.5" height="12.5" rx="1" />
      <rect x="11.75" y="3.75" width="5.5" height="12.5" rx="1" />
    </svg>
  );
}

export interface CompareToggleProps {
  readonly slug: string;
  /** The pattern's headword in the page language, for the button's accessible name. */
  readonly name: string;
  /** `card` is an icon button beside a card's headword; `page` shows its label. */
  readonly variant?: "card" | "page";
}

/**
 * Picks a pattern for the side-by-side comparison or takes it out. When three are already
 * picked, the button stays focusable but says why it does nothing (`aria-disabled`).
 */
export function CompareToggle({ slug, name, variant = "card" }: CompareToggleProps) {
  const messages = useMessages();
  const { isSelected, isFull, toggle } = useCompareSelection();
  const picked = isSelected(slug);
  const blocked = !picked && isFull;
  const common = {
    type: "button" as const,
    "aria-pressed": picked,
    "aria-disabled": blocked || undefined,
    title: blocked ? messages.sideBySide.full : undefined,
    onClick: () => {
      if (!blocked) toggle(slug);
    },
  };
  if (variant === "page") {
    return (
      <button
        {...common}
        className="inline-flex items-center justify-center gap-2 rounded-control border border-rule-strong px-3 py-1.5 text-caption font-medium text-graphite hover:bg-field hover:text-ink aria-disabled:opacity-50 aria-pressed:text-ink max-sm:min-h-11"
      >
        <CompareIcon filled={picked} />
        {messages.sideBySide.pageToggle}
      </button>
    );
  }
  return (
    <button
      {...common}
      aria-label={messages.sideBySide.cardToggle(name)}
      title={blocked ? messages.sideBySide.full : messages.sideBySide.cardToggle(name)}
      className={`${buttonClassName("icon")} aria-disabled:opacity-50 aria-pressed:text-ink`}
    >
      <CompareIcon filled={picked} />
    </button>
  );
}
