import { localizePattern } from "@/entities/pattern/i18n/catalogText";
import { RELEASES_URL, releaseUrl, resolveReleases } from "@/entities/pattern/catalog/releases";
import { patternHeadword } from "@/entities/pattern/model/pattern";
import { PatternCard } from "@/entities/pattern/ui/PatternCard";
import { CompareToggle } from "@/features/compare-patterns/ui/CompareToggle";
import { FavoriteButton } from "@/features/save-patterns/ui/FavoriteButton";
import { useLocale, type Locale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

const GRID_CLASS_NAME = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3";

/** `2026-12-18` as "2026년 12월 18일" or "December 18, 2026", read as a calendar date. */
function formatDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === "ko" ? "ko-KR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

function ExternalLink({ href, children }: { readonly href: string; readonly children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={textLinkClassName}>
      {children}
      <span aria-hidden="true"> ↗</span>
    </a>
  );
}

/** The patterns each release added, newest first, with a link to that release on GitHub. */
export function WhatsNewPage() {
  const locale = useLocale();
  const messages = useMessages();
  const releases = resolveReleases();

  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${messages.whatsNew.title} · UI Pattern Atlas`}</title>
      <header className="pb-8">
        <h1 className="text-display font-semibold">{messages.whatsNew.title}</h1>
        <p className="mt-2 text-body-sm text-graphite">{messages.whatsNew.intro}</p>
        <p className="mt-3 text-caption">
          <ExternalLink href={RELEASES_URL}>{messages.whatsNew.allReleases}</ExternalLink>
        </p>
      </header>

      {releases.map((release) => {
        const headingId = `release-${release.version.replaceAll(".", "-")}`;
        const patterns = release.patterns.map((pattern) => localizePattern(pattern, locale));
        return (
          <section
            key={release.version}
            aria-labelledby={headingId}
            className="border-t border-rule py-8"
          >
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h2 id={headingId} className="flex flex-wrap items-baseline gap-x-3">
                <span className="text-title font-medium">
                  {messages.whatsNew.release(release.version)}
                </span>{" "}
                <time dateTime={release.date} className="text-caption text-graphite">
                  {formatDate(release.date, locale)}
                </time>
              </h2>
              <p className="flex flex-wrap items-baseline gap-x-3 text-caption text-graphite">
                {patterns.length > 0 ? (
                  <span className="tabular-nums">{messages.whatsNew.count(patterns.length)}</span>
                ) : null}
                <ExternalLink href={releaseUrl(release.version)}>
                  {messages.whatsNew.releaseNotes(release.version)}
                </ExternalLink>
              </p>
            </div>
            {patterns.length > 0 ? (
              <ul aria-labelledby={headingId} className={GRID_CLASS_NAME}>
                {patterns.map((pattern) => (
                  <li key={pattern.slug}>
                    <PatternCard
                      pattern={pattern}
                      action={
                        <div className="flex">
                          <FavoriteButton
                            slug={pattern.slug}
                            name={patternHeadword(pattern, locale)}
                          />
                          <CompareToggle
                            slug={pattern.slug}
                            name={patternHeadword(pattern, locale)}
                          />
                        </div>
                      }
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-body-sm text-graphite">{messages.whatsNew.none}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
