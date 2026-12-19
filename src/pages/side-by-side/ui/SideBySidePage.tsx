import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import {
  categoryName,
  localizePattern,
  localizedPatterns,
} from "@/entities/pattern/i18n/catalogText";
import {
  hasCopyReadySource,
  patternHeadword,
  patternPath,
  patternSecondaryName,
  type Pattern,
} from "@/entities/pattern/model/pattern";
import type { PatternCategoryId } from "@/entities/pattern/model/category";
import { usePatternGuide } from "@/entities/pattern/model/usePatternGuide";
import {
  COMPARE_LIMIT,
  COMPARE_MINIMUM,
  COMPARE_PARAM,
  compareSearch,
  parseSelection,
  selectionChanged,
} from "@/features/compare-patterns/model/compareSelection";
import { compareSelectionStore } from "@/features/compare-patterns/model/useCompareSelection";
import { useLocale, type Locale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Button, buttonClassName } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";
import { IMPLEMENTATION_ID } from "@/widgets/pattern-detail/ui/DemoPanel";
import { GuidanceList } from "@/widgets/pattern-detail/ui/PatternDetail";
import { PatternPreview } from "@/widgets/pattern-detail/ui/PatternPreview";

const isKnown = (slug: string) => findPatternBySlug(slug) !== undefined;

/** What the address held that the page left out, passed along when it cleans the address. */
interface Dropped {
  readonly unknown: number;
  readonly duplicates: number;
  readonly overflow: number;
}

function droppedFrom(state: unknown): Dropped | undefined {
  if (typeof state !== "object" || state === null || !("dropped" in state)) return undefined;
  return state.dropped as Dropped;
}

/** Static class names, so Tailwind sees each one. */
const COLUMNS = ["", "", "md:grid-cols-2", "md:grid-cols-3"] as const;

/** The patterns that can be added, grouped by catalog topic in catalog order. */
function patternGroups(locale: Locale) {
  const groups = new Map<PatternCategoryId, Pattern[]>();
  for (const pattern of localizedPatterns(locale)) {
    const group = groups.get(pattern.category);
    if (group) group.push(pattern);
    else groups.set(pattern.category, [pattern]);
  }
  return [...groups];
}

/**
 * Two or three patterns the reader picked, compared on the same aspects in the same order. The
 * address holds the picks (`?patterns=a,b,c`); a reopened or shared link shows them again.
 */
export function SideBySidePage() {
  const locale = useLocale();
  const messages = useMessages();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const raw = searchParams.get(COMPARE_PARAM);
  const parsed = parseSelection(raw, isKnown);
  const key = parsed.slugs.join(",");
  const changed = selectionChanged(parsed);
  const { unknown, duplicates, overflow } = parsed;
  const slugs = key === "" ? [] : key.split(",");
  const patterns = slugs.flatMap((slug) => {
    const pattern = findPatternBySlug(slug);
    return pattern ? [localizePattern(pattern, locale)] : [];
  });
  const dropped = droppedFrom(location.state);

  /**
   * Shows other picks. The stored picks change first: an address without picks restores the
   * stored ones, so removing the last pattern must not bring it back.
   */
  function show(next: readonly string[]) {
    compareSelectionStore.replace(next);
    const search = compareSearch(next);
    void navigate({ search: search ? `?${search}` : "" }, { replace: true });
  }

  // Keep only what the page shows in the address, and say what was left out.
  useEffect(() => {
    if (!changed) return;
    const search = compareSearch(key === "" ? [] : key.split(","));
    void navigate(
      { search: search ? `?${search}` : "" },
      { replace: true, state: { dropped: { unknown, duplicates, overflow } } },
    );
  }, [changed, key, unknown, duplicates, overflow, navigate]);

  // Opened without picks in the address: show the ones picked while browsing.
  useEffect(() => {
    if (raw !== null) return;
    const picked = compareSelectionStore.getSnapshot();
    if (picked.length > 0) {
      void navigate({ search: `?${compareSearch(picked)}` }, { replace: true });
    }
  }, [raw, navigate]);

  // The address leads; picks made here are still picked when the reader goes back to browse.
  useEffect(() => {
    if (raw === null) return;
    compareSelectionStore.replace(key === "" ? [] : key.split(","));
  }, [raw, key]);

  const full = slugs.length >= COMPARE_LIMIT;
  const columns = COLUMNS[patterns.length] ?? "";
  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${messages.sideBySide.title} · UI Pattern Atlas`}</title>
      <meta name="robots" content="noindex" />
      <h1 className="text-display font-semibold">{messages.sideBySide.title}</h1>
      <p className="mt-3 max-w-search text-lead text-graphite">{messages.sideBySide.lead}</p>

      {dropped ? (
        <div role="status" className="mt-6 space-y-1 text-body-sm text-graphite">
          {dropped.unknown > 0 ? <p>{messages.sideBySide.unknown(dropped.unknown)}</p> : null}
          {dropped.duplicates > 0 ? <p>{messages.sideBySide.duplicates}</p> : null}
          {dropped.overflow > 0 ? <p>{messages.sideBySide.overflow(dropped.overflow)}</p> : null}
        </div>
      ) : null}

      <div className="mt-8 flex flex-wrap items-end gap-3">
        <label className="grid w-full max-w-search gap-1 text-caption sm:w-auto">
          {messages.sideBySide.add}
          <select
            value=""
            disabled={full}
            aria-describedby={full ? "side-by-side-full" : undefined}
            onChange={(event) => {
              if (event.target.value) show([...slugs, event.target.value]);
            }}
            className="min-h-11 rounded-input border border-rule-strong bg-paper px-3 text-body disabled:opacity-50"
          >
            <option value="">{messages.sideBySide.choose}</option>
            {patternGroups(locale).map(([category, group]) => (
              <optgroup key={category} label={categoryName(category, locale)}>
                {group
                  .filter((pattern) => !slugs.includes(pattern.slug))
                  .map((pattern) => (
                    <option key={pattern.slug} value={pattern.slug}>
                      {patternHeadword(pattern, locale)}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </label>
        {slugs.length > 0 ? (
          <Button className="min-h-11" onClick={() => show([])}>
            {messages.sideBySide.clear}
          </Button>
        ) : null}
        {full ? (
          <p id="side-by-side-full" className="text-caption text-graphite sm:pb-3">
            {messages.sideBySide.full}
          </p>
        ) : null}
      </div>

      {patterns.length > 0 ? (
        <ol aria-label={messages.sideBySide.selected} className={`mt-8 grid gap-3 ${columns}`}>
          {patterns.map((pattern, index) => {
            const name = patternHeadword(pattern, locale);
            const secondary = patternSecondaryName(pattern, locale);
            return (
              <li
                key={pattern.slug}
                className="flex items-start justify-between gap-3 rounded-surface bg-field px-4 py-3"
              >
                <p className="min-w-0">
                  <span className="text-caption text-graphite">{index + 1}</span>{" "}
                  <Link
                    to={patternPath(pattern)}
                    className={`text-headword font-semibold ${textLinkClassName}`}
                  >
                    {name}
                  </Link>
                  {secondary ? (
                    <span className="block text-caption text-graphite">{secondary}</span>
                  ) : null}
                </p>
                <button
                  type="button"
                  aria-label={messages.sideBySide.remove(name)}
                  title={messages.sideBySide.remove(name)}
                  onClick={() => show(slugs.filter((slug) => slug !== pattern.slug))}
                  className={`${buttonClassName("icon")} shrink-0`}
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                    className="size-4"
                  >
                    <path d="M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ol>
      ) : null}

      {patterns.length < COMPARE_MINIMUM ? (
        <p className="mt-6 text-body text-graphite">
          {patterns.length === 0
            ? messages.sideBySide.pick
            : messages.sideBySide.needMore(COMPARE_MINIMUM - patterns.length)}
        </p>
      ) : null}

      {patterns.length > 0 ? (
        <>
          <Aspect id="description" patterns={patterns} columns={columns}>
            {(pattern) => (
              <>
                <p className="text-body font-medium">{pattern.summary}</p>
                <p className="mt-2 text-body text-ink/80">{pattern.description}</p>
              </>
            )}
          </Aspect>
          <Aspect id="preview" patterns={patterns} columns={columns}>
            {(pattern) => <PatternPreview key={pattern.slug} loadPreview={pattern.loadPreview} />}
          </Aspect>
          <Aspect id="whenToUse" patterns={patterns} columns={columns}>
            {(pattern) => <GuideItems pattern={pattern} aspect="whenToUse" />}
          </Aspect>
          <Aspect id="whenNotToUse" patterns={patterns} columns={columns}>
            {(pattern) => <GuideItems pattern={pattern} aspect="whenNotToUse" />}
          </Aspect>
          <Aspect id="accessibility" patterns={patterns} columns={columns}>
            {(pattern) => <GuideItems pattern={pattern} aspect="accessibility" />}
          </Aspect>
          <Aspect id="code" patterns={patterns} columns={columns}>
            {(pattern) => <CodeLink pattern={pattern} />}
          </Aspect>
        </>
      ) : null}
    </div>
  );
}

type AspectId = "description" | "preview" | "whenToUse" | "whenNotToUse" | "accessibility" | "code";

/**
 * One aspect for every picked pattern, in the order picked. Wide screens put the patterns side
 * by side; small screens stack them, each still named, so the same aspects line up either way.
 */
function Aspect({
  id,
  patterns,
  columns,
  children,
}: {
  readonly id: AspectId;
  readonly patterns: readonly Pattern[];
  readonly columns: string;
  readonly children: (pattern: Pattern) => ReactNode;
}) {
  const locale = useLocale();
  const messages = useMessages();
  const headingId = `side-by-side-${id}`;
  return (
    <section aria-labelledby={headingId} className="mt-10 border-t border-rule pt-6">
      <h2 id={headingId} className="text-title font-medium">
        {messages.sideBySide.aspects[id]}
      </h2>
      <div className={`mt-5 grid gap-x-6 gap-y-8 ${columns}`}>
        {patterns.map((pattern) => (
          <div key={pattern.slug} className="min-w-0">
            <h3 className="text-caption font-medium text-graphite">
              {patternHeadword(pattern, locale)}
            </h3>
            <div className="mt-2">{children(pattern)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function GuideItems({
  pattern,
  aspect,
}: {
  readonly pattern: Pattern;
  readonly aspect: "whenToUse" | "whenNotToUse" | "accessibility";
}) {
  const messages = useMessages();
  const { status, guide, retry } = usePatternGuide(pattern.loadGuide);
  if (guide) {
    if (aspect === "accessibility") {
      return (
        <ul className="list-disc space-y-3 pl-5 text-body">
          {guide.accessibility.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    }
    return <GuidanceList items={guide[aspect]} tone={aspect === "whenToUse" ? "do" : "dont"} />;
  }
  if (status === "failed") {
    return (
      <div role="alert" className="flex flex-wrap items-center gap-3 text-body text-graphite">
        {messages.detail.guideFailed}
        <Button onClick={retry}>{messages.detail.retry}</Button>
      </div>
    );
  }
  return <div aria-busy="true" aria-label={messages.detail.guideLoading} className="h-6" />;
}

function CodeLink({ pattern }: { readonly pattern: Pattern }) {
  const messages = useMessages();
  if (!hasCopyReadySource(pattern)) {
    return (
      <>
        <p className="text-body text-graphite">{messages.sideBySide.noCode}</p>
        <Link
          to={patternPath(pattern)}
          className={`mt-2 inline-block text-body-sm ${textLinkClassName}`}
        >
          {messages.sideBySide.openPage}
        </Link>
      </>
    );
  }
  const files = pattern.sources ?? [];
  return (
    <>
      <p className="text-body-sm text-graphite">{messages.sideBySide.codeFiles(files.length)}</p>
      <ul className="mt-1 space-y-0.5 font-mono text-caption">
        {files.map((file) => (
          <li key={file.fileName}>{file.fileName}</li>
        ))}
      </ul>
      <Link
        to={`${patternPath(pattern)}#${IMPLEMENTATION_ID}`}
        className={`mt-2 inline-block text-body-sm ${textLinkClassName}`}
      >
        {messages.sideBySide.openCode}
      </Link>
    </>
  );
}
