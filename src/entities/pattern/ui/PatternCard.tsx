import type { ReactNode } from "react";
import { Link } from "react-router";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Highlight } from "@/shared/ui/Highlight";

import {
  hasCopyReadySource,
  patternHeadword,
  patternPath,
  patternSecondaryName,
  type Pattern,
} from "@/entities/pattern/model/pattern";
import { ThumbnailFrame } from "@/entities/pattern/ui/ThumbnailFrame";

/**
 * Outlined catalog card: the thumbnail fills the top and the text sits under a rule. The card
 * clips the thumbnail frame to its corners. Shared by pattern and comparison cards.
 */
export const catalogCardClassName =
  "group flex h-full flex-col overflow-hidden rounded-surface border border-rule transition-colors hover:border-rule-strong motion-reduce:transition-none";
export const catalogCardBodyClassName = "flex-1 border-t border-rule px-4 pt-3.5 pb-4";
export const catalogCardHeadwordClassName =
  "text-headword font-semibold decoration-1 underline-offset-4 group-hover:underline";

export interface PatternCardProps {
  readonly pattern: Pattern;
  /** Current search text; matching parts of the name and summary are highlighted. */
  readonly query?: string;
  /** Matched alias or domain shown when the query does not appear in the visible copy. */
  readonly matchHint?: string | null;
  /** Catalog search string to restore when the user comes back from the detail page. */
  readonly returnSearch?: string;
  /**
   * Up to two icon controls for this entry, such as save and compare. They sit beside the
   * headword as siblings of the card link, so each is reached and announced on its own, and they
   * never cover the looping thumbnail.
   */
  readonly action?: ReactNode;
}

/**
 * Dictionary-style entry: a live miniature of the pattern, the Korean headword with
 * its English term, and a one-line definition. The whole entry is one link.
 */
export function PatternCard({
  pattern,
  query = "",
  matchHint,
  returnSearch,
  action,
}: PatternCardProps) {
  const locale = useLocale();
  const messages = useMessages();
  const secondaryName = patternSecondaryName(pattern, locale);
  const card = (
    <Link to={patternPath(pattern)} state={{ returnSearch }} className={catalogCardClassName}>
      <ThumbnailFrame load={pattern.loadThumbnail} />
      <div className={catalogCardBodyClassName}>
        <h3 className={action ? "flex flex-col pr-20" : "flex flex-col"}>
          <span className={catalogCardHeadwordClassName}>
            <Highlight text={patternHeadword(pattern, locale)} query={query} />
          </span>
          {secondaryName ? (
            <>
              {" "}
              <span className="text-caption font-normal text-graphite">
                <Highlight text={secondaryName} query={query} />
              </span>
            </>
          ) : null}
        </h3>
        {pattern.example ? (
          <p className="mt-2 text-caption font-medium text-graphite">
            <Highlight
              text={`${pattern.example.service} · ${pattern.example.title}`}
              query={query}
            />
          </p>
        ) : null}
        <p
          className={
            pattern.example ? "mt-1 text-body-sm text-ink/80" : "mt-2 text-body-sm text-ink/80"
          }
        >
          <Highlight text={pattern.summary} query={query} />
        </p>
        {hasCopyReadySource(pattern) ? (
          <p className="mt-2 text-micro text-graphite">{messages.catalog.codeIncluded}</p>
        ) : null}
        {matchHint ? (
          <p className="mt-2 truncate text-micro text-graphite">
            <span className="mr-1 font-medium">{messages.search.matchedBy}</span>{" "}
            <Highlight text={matchHint} query={query} />
          </p>
        ) : null}
      </div>
      <span className="sr-only">{messages.catalog.demo}</span>
    </Link>
  );
  if (!action) return card;
  // The thumbnail is 3:2, so the body starts two thirds of the card's width down.
  return (
    <div className="@container relative h-full">
      {card}
      <div className="absolute top-[calc(200cqw/3+0.5rem)] right-2">{action}</div>
    </div>
  );
}
