import { Link } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { localizePattern } from "@/entities/pattern/i18n/catalogText";
import { patternHeadword, type Pattern } from "@/entities/pattern/model/pattern";
import { PatternCard } from "@/entities/pattern/ui/PatternCard";
import { useSavedPatterns } from "@/features/save-patterns/model/useSavedPatterns";
import { CompareToggle } from "@/features/compare-patterns/ui/CompareToggle";
import { FavoriteButton } from "@/features/save-patterns/ui/FavoriteButton";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

const GRID_CLASS_NAME = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3";

function SavedGrid({ label, patterns }: { readonly label: string; readonly patterns: Pattern[] }) {
  const locale = useLocale();
  return (
    <ul aria-label={label} className={GRID_CLASS_NAME}>
      {patterns.map((pattern) => (
        <li key={pattern.slug}>
          <PatternCard
            pattern={pattern}
            action={
              <div className="flex">
                <FavoriteButton slug={pattern.slug} name={patternHeadword(pattern, locale)} />
                <CompareToggle slug={pattern.slug} name={patternHeadword(pattern, locale)} />
              </div>
            }
          />
        </li>
      ))}
    </ul>
  );
}

/** Patterns saved on this device and the ones opened most recently, each in the page language. */
export function SavedPage() {
  const locale = useLocale();
  const messages = useMessages();
  const { favorites, recent, clearRecent } = useSavedPatterns();
  const toPatterns = (slugs: readonly string[]) =>
    slugs.flatMap((slug) => {
      const entry = findPatternBySlug(slug);
      return entry ? [localizePattern(entry, locale)] : [];
    });
  const saved = toPatterns(favorites);
  const viewed = toPatterns(recent);

  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${messages.saved.title} · UI Pattern Atlas`}</title>
      {/* The lists live on one device, so the page has nothing for search engines. */}
      <meta name="robots" content="noindex" />
      <header className="pb-8">
        <h1 className="text-display font-semibold">{messages.saved.title}</h1>
        <p className="mt-2 text-body-sm text-graphite">{messages.saved.intro}</p>
      </header>

      <section aria-labelledby="saved-favorites" className="border-t border-rule py-8">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="saved-favorites" className="text-title font-medium">
            {messages.saved.favorites}
          </h2>
          <span className="text-caption text-graphite tabular-nums">
            {messages.saved.count(saved.length)}
          </span>
        </div>
        {saved.length > 0 ? (
          <SavedGrid label={messages.saved.favorites} patterns={saved} />
        ) : (
          <p className="text-body-sm text-graphite">
            {messages.saved.favoritesEmpty}{" "}
            <Link to="/" className={textLinkClassName}>
              {messages.saved.browse}
            </Link>
          </p>
        )}
      </section>

      <section aria-labelledby="saved-recent" className="border-t border-rule py-8">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="saved-recent" className="text-title font-medium">
            {messages.saved.recent}
          </h2>
          <div className="flex items-baseline gap-3">
            <span className="text-caption text-graphite tabular-nums">
              {messages.saved.count(viewed.length)}
            </span>
            {viewed.length > 0 ? (
              <Button onClick={clearRecent}>{messages.saved.clearRecent}</Button>
            ) : null}
          </div>
        </div>
        {viewed.length > 0 ? (
          <SavedGrid label={messages.saved.recent} patterns={viewed} />
        ) : (
          <p className="text-body-sm text-graphite">{messages.saved.recentEmpty}</p>
        )}
      </section>
    </div>
  );
}
