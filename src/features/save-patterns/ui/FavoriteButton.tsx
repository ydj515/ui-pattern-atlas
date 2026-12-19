import { useSavedPatterns } from "@/features/save-patterns/model/useSavedPatterns";
import { useMessages } from "@/shared/i18n/messages";
import { buttonClassName } from "@/shared/ui/primitives/Button";

const STAR =
  "M10 1.8a.9.9 0 0 1 .8.5l2.2 4.5 5 .7a.9.9 0 0 1 .5 1.5l-3.6 3.5.9 4.9a.9.9 0 0 1-1.3 1L10 16.1l-4.5 2.3a.9.9 0 0 1-1.3-1l.9-4.9L1.5 9a.9.9 0 0 1 .5-1.5l5-.7 2.2-4.5a.9.9 0 0 1 .8-.5Z";

function StarIcon({ filled }: { readonly filled: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="size-5 shrink-0"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={filled ? 0 : 1.5}
      strokeLinejoin="round"
    >
      <path d={STAR} />
    </svg>
  );
}

export interface FavoriteButtonProps {
  readonly slug: string;
  /** The pattern's headword in the page language, for the button's accessible name. */
  readonly name: string;
  /**
   * `card` is an icon button beside a catalog card's headword; `page` shows its label beside the
   * star, next to the copy button on a pattern page.
   */
  readonly variant?: "card" | "page";
}

/** Saves a pattern on this device or removes it. The pressed state says whether it is saved. */
export function FavoriteButton({ slug, name, variant = "card" }: FavoriteButtonProps) {
  const messages = useMessages();
  const { isFavorite, toggleFavorite } = useSavedPatterns();
  const saved = isFavorite(slug);
  if (variant === "page") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        onClick={() => toggleFavorite(slug)}
        className="inline-flex items-center justify-center gap-2 rounded-control border border-rule-strong px-3 py-1.5 text-caption font-medium text-graphite hover:bg-field hover:text-ink aria-pressed:text-ink max-sm:min-h-11"
      >
        <StarIcon filled={saved} />
        {messages.saved.pageToggle}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={messages.saved.cardToggle(name)}
      title={messages.saved.cardToggle(name)}
      onClick={() => toggleFavorite(slug)}
      className={`${buttonClassName("icon")} aria-pressed:text-ink`}
    >
      <StarIcon filled={saved} />
    </button>
  );
}
