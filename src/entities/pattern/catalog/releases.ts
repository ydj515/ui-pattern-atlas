/**
 * Patterns each release added, newest release first, for the "New patterns" page.
 *
 * `CHANGELOG.md` is the source of each release; `releases.test.ts` fails when a released
 * version or its date is missing here, when the count differs from the "N patterns" line in that
 * version's Added section, or when a slug is unknown or listed twice. List only patterns that
 * are new in that release: a pattern that only moved to another topic is not new.
 * 1.0.0, the first release, is left out: it published the whole catalog.
 */
import { findPatternBySlug } from "@/entities/pattern/catalog";
import type { Pattern } from "@/entities/pattern/model/pattern";

export interface PatternRelease {
  /** Semantic version without the `v`, as in the CHANGELOG heading. */
  readonly version: string;
  /** Release date, `YYYY-MM-DD`. */
  readonly date: string;
  /** Slugs of the patterns this release added; empty when it added none. */
  readonly added: readonly string[];
}

export const PATTERN_RELEASES: readonly PatternRelease[] = [
  { version: "1.4.4", date: "2026-12-19", added: [] },
  { version: "1.4.3", date: "2026-12-19", added: [] },
  { version: "1.4.2", date: "2026-12-19", added: [] },
  {
    version: "1.4.1",
    date: "2026-12-18",
    added: [
      "card-flip",
      "card-stack-hover",
      "chart-drilldown",
      "chart-morph",
      "cross-filtering",
      "crosstab",
      "drag-to-group",
      "filter-reflow",
      "fishbone-diagram",
      "floating-cards",
      "flowchart",
      "group-subtotals",
      "in-cell-data-bars",
      "mind-map",
      "resizable-widget",
      "sankey-diagram",
      "scroll-background-color",
      "scroll-linked-zoom",
      "scroll-text-fill",
      "scroll-video-scrubbing",
      "snap-to-grid",
      "stacking-cards",
      "swimlane-diagram",
      "two-by-two-matrix",
      "two-tier-sidebar",
      "what-if-slider",
    ],
  },
  { version: "1.4.0", date: "2026-12-18", added: [] },
  { version: "1.3.0", date: "2026-12-12", added: [] },
  { version: "1.2.0", date: "2026-12-12", added: [] },
  { version: "1.1.0", date: "2026-12-08", added: [] },
];

export const RELEASES_URL = "https://github.com/ydj515/ui-pattern-atlas/releases";

/** The GitHub release published from that version's CHANGELOG section. */
export function releaseUrl(version: string): string {
  return `${RELEASES_URL}/tag/v${version}`;
}

export interface ResolvedRelease extends PatternRelease {
  /** The added patterns that are still in the catalog, in the order listed. */
  readonly patterns: readonly Pattern[];
}

/**
 * Releases with their patterns. A slug that no longer names a pattern (renamed or removed later)
 * is skipped, so the page never links to a missing page.
 */
export function resolveReleases(
  releases: readonly PatternRelease[] = PATTERN_RELEASES,
  find: (slug: string) => Pattern | undefined = findPatternBySlug,
): readonly ResolvedRelease[] {
  return releases.map((release) => ({
    ...release,
    patterns: release.added.flatMap((slug) => {
      const pattern = find(slug);
      return pattern ? [pattern] : [];
    }),
  }));
}

/** The newest release that added patterns, for the link on the catalog. */
export function latestAdditions(
  releases: readonly ResolvedRelease[] = resolveReleases(),
): ResolvedRelease | undefined {
  return releases.find((release) => release.patterns.length > 0);
}
