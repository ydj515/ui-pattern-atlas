import { useCallback, useLayoutEffect, useRef } from "react";
import { Link } from "react-router";

import {
  CATALOG_TABS,
  FLOWS_TAB,
  resolveCatalogCategory,
  ROADMAP_TOPICS,
  catalogCategoryHref,
  catalogSectionFor,
  comparisonSlug,
  type RoadmapEntry,
  type RoadmapTopic,
} from "@/entities/pattern/catalog/roadmap";
import {
  localizedPatterns,
  roadmapEntryText,
  topicDescription,
  topicName,
} from "@/entities/pattern/i18n/catalogText";
import { PATTERNS } from "@/entities/pattern/catalog";
import { comparisonThumbnailLoader } from "@/entities/pattern/catalog/comparisons/comparisonThumbnailLoader";
import {
  roadmapEntryDestination,
  roadmapEntryHref,
  type RoadmapEntryStatus,
} from "@/entities/pattern/catalog/roadmapLinks";
import {
  hasCopyReadySource,
  patternHeadword,
  patternSecondaryName,
  type Pattern,
} from "@/entities/pattern/model/pattern";
import {
  catalogCardBodyClassName,
  catalogCardClassName,
  catalogCardHeadwordClassName,
  PatternCard,
} from "@/entities/pattern/ui/PatternCard";
import { ThumbnailFrame } from "@/entities/pattern/ui/ThumbnailFrame";
import {
  patternMatchHint,
  searchPartialPatterns,
  searchPatterns,
} from "@/features/search-patterns/model/searchPatterns";
import { roadmapEntryMatcher } from "@/features/search-patterns/model/searchRoadmap";
import { CategoryFilter } from "@/features/search-patterns/ui/CategoryFilter";
import { SearchField, SearchJumpButton } from "@/features/search-patterns/ui/SearchField";
import { CompareToggle } from "@/features/compare-patterns/ui/CompareToggle";
import { FavoriteButton } from "@/features/save-patterns/ui/FavoriteButton";
import { ThumbnailMotionToggle } from "@/features/thumbnail-motion/ui/ThumbnailMotionToggle";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { useUrlSearchText } from "@/shared/lib/useUrlSearchText";
import { useCurrentSection } from "@/shared/lib/useCurrentSection";
import { Highlight } from "@/shared/ui/Highlight";
import { Button } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

import { BackToTopButton } from "@/shared/ui/BackToTopButton";
import { GUIDES, searchGuides } from "@/widgets/situation-guide/model/guides";
import { FlowList } from "@/widgets/situation-guide/ui/SituationGuide";

import {
  TopicIndex,
  TopicPicker,
  topicHeadingId,
  topicSectionId,
} from "@/pages/catalog/ui/TopicNavigation";

const QUERY_PARAM = "q";
const CATEGORY_PARAM = "category";
/** `?code=1` keeps only patterns that offer implementation files. */
const CODE_PARAM = "code";

interface CatalogReference {
  readonly topic: RoadmapTopic;
  readonly entry: RoadmapEntry;
  readonly href: string;
  readonly status: RoadmapEntryStatus;
  readonly hasDemo: boolean;
}

const TOPICS = ROADMAP_TOPICS.map((topic) => ({
  ...topic,
  section: catalogSectionFor(topic),
  references: topic.entries.flatMap((entry) => {
    const { href, status, hasDemo } = roadmapEntryDestination(topic, entry);
    if (topic.kind !== "비교" && hasDemo) return [];
    return [{ topic, entry, href: href ?? roadmapEntryHref(topic, entry), status, hasDemo }];
  }),
}));

/**
 * Entries under each category tab while browsing: demos plus roadmap and comparison entries,
 * and under the flows tab its guides. With the code filter on, only patterns that offer
 * implementation files count.
 */
function countTabs(codeOnly: boolean): Readonly<Record<string, number>> {
  return Object.fromEntries(
    CATALOG_TABS.map(({ id }) => [
      id,
      id === FLOWS_TAB
        ? GUIDES.length
        : TOPICS.filter((topic) => id === "all" || topic.section?.id === id).reduce(
            (sum, topic) =>
              sum +
              PATTERNS.filter(
                (pattern) =>
                  pattern.category === topic.id && (!codeOnly || hasCopyReadySource(pattern)),
              ).length +
              (codeOnly ? 0 : topic.references.length),
            0,
          ),
    ]),
  );
}

const TAB_COUNTS = countTabs(false);
const CODE_TAB_COUNTS = countTabs(true);

const GRID_CLASS_NAME = "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3";

interface PatternGridProps {
  readonly label: string;
  readonly patterns: readonly Pattern[];
  readonly query: string;
  readonly returnSearch: string;
}

function PatternGrid({ label, patterns, query, returnSearch }: PatternGridProps) {
  const locale = useLocale();
  const hasQuery = query.trim() !== "";
  return (
    <ul aria-label={label} className={GRID_CLASS_NAME}>
      {patterns.map((pattern) => {
        const matchHint = hasQuery
          ? patternMatchHint(pattern, query, locale, [
              patternHeadword(pattern, locale),
              patternSecondaryName(pattern, locale),
              pattern.example ? `${pattern.example.service} ${pattern.example.title}` : null,
              pattern.summary,
            ])
          : null;
        return (
          <li key={pattern.slug}>
            <PatternCard
              pattern={pattern}
              query={query}
              matchHint={matchHint}
              returnSearch={returnSearch}
              action={
                <div className="flex">
                  <FavoriteButton slug={pattern.slug} name={patternHeadword(pattern, locale)} />
                  <CompareToggle slug={pattern.slug} name={patternHeadword(pattern, locale)} />
                </div>
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

function ReferenceList({
  references,
  query,
  returnSearch,
}: {
  readonly references: readonly CatalogReference[];
  readonly returnSearch: string;
  readonly query: string;
}) {
  const locale = useLocale();
  const messages = useMessages();
  return (
    <ul
      aria-label={messages.catalog.references}
      className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {references.map(({ topic, entry, href, status }) => {
        const text = roadmapEntryText(topic, entry, locale);
        return (
          <li key={href} className="border-t border-rule">
            <Link to={href} state={{ returnSearch }} className="group block py-4">
              <h3 className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-headword font-semibold underline-offset-4 group-hover:underline">
                  <Highlight text={text.title} query={query} />
                </span>
                {text.secondaryName ? (
                  <>
                    {" "}
                    <span className="text-caption text-graphite">
                      <Highlight text={text.secondaryName} query={query} />
                    </span>
                  </>
                ) : null}
              </h3>
              <p className="mt-1 text-body-sm text-ink/80">
                <Highlight text={text.description} query={query} />
              </p>
              <p className="mt-1 text-micro text-graphite">{messages.entryStatus[status]}</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Comparison guides as dictionary-style cards: a looping miniature of both sides, then the pair. */
function ComparisonGrid({
  references,
  query,
  returnSearch,
}: {
  readonly references: readonly CatalogReference[];
  readonly query: string;
  readonly returnSearch: string;
}) {
  const locale = useLocale();
  const messages = useMessages();
  return (
    <ul aria-label={messages.catalog.comparisonGuides} className={GRID_CLASS_NAME}>
      {references.map(({ topic, entry, href, status }) => {
        const loadThumbnail = comparisonThumbnailLoader(comparisonSlug(entry));
        const text = roadmapEntryText(topic, entry, locale);
        return (
          <li key={href}>
            <Link to={href} state={{ returnSearch }} className={catalogCardClassName}>
              <ThumbnailFrame load={loadThumbnail} />
              <div className={catalogCardBodyClassName}>
                <h3 className="flex flex-col">
                  <span className={catalogCardHeadwordClassName}>
                    <Highlight text={text.title} query={query} />
                  </span>
                  {text.secondaryName ? (
                    <>
                      {" "}
                      <span className="text-caption font-normal text-graphite">
                        <Highlight text={text.secondaryName} query={query} />
                      </span>
                    </>
                  ) : null}
                </h3>
                <p className="mt-2 text-body-sm text-ink/80">
                  <Highlight text={text.description} query={query} />
                </p>
                <p className="mt-1 text-micro text-graphite">{messages.entryStatus[status]}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function CatalogPage() {
  const locale = useLocale();
  const messages = useMessages();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { text, update: updateText, searchParams } = useUrlSearchText(QUERY_PARAM);
  const {
    category,
    section: selectedSection,
    activeTab,
  } = resolveCatalogCategory(searchParams.get(CATEGORY_PARAM));
  const trimmedText = text.trim();
  const isBrowsing = !trimmedText;
  const selectedTopic = ROADMAP_TOPICS.find((topic) => topic.id === category);
  const onFlows = activeTab === FLOWS_TAB;
  // Flows are not patterns, so the code filter stays in the address but does not apply there.
  const codeRequested = searchParams.get(CODE_PARAM) === "1";
  const codeOnly = codeRequested && !onFlows;
  const currentScopeLabel = selectedTopic
    ? topicName(selectedTopic, locale)
    : selectedSection
      ? messages.sections[selectedSection.id]
      : category === "status"
        ? messages.sections.components
        : onFlows
          ? messages.sections.flows
          : null;
  // Keep sibling topics available when narrowing a search to one topic.
  const scope = category === "status" ? category : activeTab;
  const visibleTopics = TOPICS.filter((topic) => {
    if (!isBrowsing && scope !== "status") return scope === "all" || topic.section?.id === scope;
    if (selectedSection) return topic.section?.id === selectedSection.id;
    if (category === "status") return topic.id === "loading" || topic.id === "empty-error";
    return category === "all" || topic.id === category;
  });
  const returnSearch = searchParams.toString() ? `?${searchParams.toString()}` : "";
  const allLocalizedPatterns = localizedPatterns(locale);
  const patternMatches = searchPatterns(allLocalizedPatterns, { text, category: "all" }).filter(
    (pattern) => !codeOnly || hasCopyReadySource(pattern),
  );
  const matchesReference = roadmapEntryMatcher(text, locale);
  const groups = visibleTopics.map((topic) => {
    const patterns = patternMatches.filter((pattern) => pattern.category === topic.id);
    const references = codeOnly
      ? []
      : topic.references.filter(({ entry }) => matchesReference(topic, entry));
    return { topic, patterns, references, count: patterns.length + references.length };
  });
  const resultGroups =
    category === scope || isBrowsing ? groups : groups.filter(({ topic }) => topic.id === category);
  const visibleIds = new Set(resultGroups.map(({ topic }) => topic.id));
  const results = patternMatches.filter((pattern) => visibleIds.has(pattern.category));
  const related = resultGroups.flatMap(({ references }) => references);
  // Comparison guides keep their thumbnail cards in search results, as when browsing.
  const comparisons = related.filter(({ topic }) => topic.kind === "비교");
  const otherReferences = related.filter(({ topic }) => topic.kind !== "비교");
  const flows = searchGuides(text, messages);
  // Searching everything lists the matching flows beside patterns and comparisons.
  const flowMatches = !onFlows && !codeOnly && !isBrowsing && category === "all" ? flows : [];
  const total = onFlows ? flows.length : results.length + related.length + flowMatches.length;
  const demoCount = onFlows
    ? flows.length
    : results.length + related.filter(({ hasDemo }) => hasDemo).length + flowMatches.length;
  const partialResults =
    total === 0 && trimmedText && !currentScopeLabel
      ? searchPartialPatterns(
          codeOnly ? allLocalizedPatterns.filter(hasCopyReadySource) : allLocalizedPatterns,
          { text, category: "all" },
          6,
        )
      : [];
  // An empty search over everything is often a sentence rather than a name; the problem finder
  // matches some of its words, so the link carries the text instead of making people retype it.
  const problemSearch =
    total === 0 && trimmedText && !currentScopeLabel && !codeOnly
      ? { pathname: "/problems", search: `?${new URLSearchParams({ q: trimmedText })}` }
      : null;

  function updateParams(next: { text?: string; category?: string; code?: boolean }) {
    const nextCategory = next.category ?? category;
    const nextCode = next.code ?? codeRequested;
    updateText(next.text ?? text, {
      edit: (params) => {
        if (nextCategory === "all") params.delete(CATEGORY_PARAM);
        else params.set(CATEGORY_PARAM, nextCategory);
        if (nextCode) params.set(CODE_PARAM, "1");
        else params.delete(CODE_PARAM);
      },
      // Typing keeps the page where it is; another category starts from the top.
      resetScroll: nextCategory !== category,
    });
  }

  const topicLinks = groups
    .filter(({ topic, count }) => count > 0 || (!isBrowsing && topic.id === category))
    .map(({ topic, count }) => ({
      id: topic.id,
      name: topicName(topic, locale),
      count,
      href: isBrowsing ? undefined : catalogCategoryHref(topic.id, returnSearch),
    }));
  // A tab that is a single topic (헷갈리는 UI) already lists itself; a second "all" entry would
  // repeat it with the same link and count.
  const overview =
    isBrowsing || topicLinks.some(({ id }) => id === scope)
      ? undefined
      : {
          id: scope,
          name: messages.sections.all,
          count: groups.reduce((sum, group) => sum + group.count, 0),
          href: catalogCategoryHref(scope, returnSearch),
        };
  const resultsRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const nav = navRef.current;
    const results = resultsRef.current;
    if (!nav || !results) return;
    // The topic picker and wrapped controls change the height of the bar.
    const measureNavigation = () => {
      results.style.setProperty("--catalog-navigation-height", `${nav.offsetHeight}px`);
    };
    measureNavigation();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measureNavigation);
    observer.observe(nav, { box: "border-box" });
    return () => observer.disconnect();
  }, []);

  // Sections count as reached once they pass under the sticky category bar.
  const readLine = useCallback(() => navRef.current?.getBoundingClientRect().bottom ?? 0, []);
  const currentTopic = useCurrentSection(
    isBrowsing ? topicLinks.map(({ id }) => topicSectionId(id)) : [],
    readLine,
  );
  const currentTopicId = isBrowsing
    ? (currentTopic?.slice(topicSectionId("").length) ?? null)
    : category;
  // The flows tab has no topics, even while searching; it keeps its own flow index.
  const showTopics = !onFlows && (overview !== undefined || topicLinks.length > 0);

  return (
    <div className="mx-auto max-w-page px-4 pb-24 sm:px-6">
      <title>{`UI Pattern Atlas · ${messages.site.name}`}</title>
      <section className="pt-8 pb-6 sm:pt-12 sm:pb-9">
        {/* The search box is the page's first visible element; the title stays for screen
            readers and search engines. */}
        <h1 ref={headingRef} tabIndex={-1} className="sr-only">
          {messages.site.name}
        </h1>
        <div className="mx-auto max-w-search">
          <SearchField
            inputRef={searchInputRef}
            value={text}
            onValueChange={(value) => updateParams({ text: value })}
          />
          <p className="mt-3 flex flex-wrap items-center justify-center gap-2 text-caption text-graphite">
            <span>{messages.catalog.suggestionsLabel}</span>
            {messages.catalog.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => updateParams({ text: suggestion, category: "all" })}
                className="inline-flex min-h-8 items-center rounded-full border border-rule bg-field px-3 text-ink hover:border-rule-strong hover:bg-field-hover"
              >
                {suggestion}
              </button>
            ))}
          </p>
          <p className="mt-3 text-center text-caption">
            <Link to="/problems" className={`${textLinkClassName} text-graphite hover:text-ink`}>
              {messages.problems.catalogLink}
            </Link>
            <span aria-hidden="true" className="text-graphite">
              {" "}
              ›
            </span>
          </p>
          {messages.catalog.demoLanguageNote ? (
            <p className="mt-2 text-center text-caption text-graphite">
              {messages.catalog.demoLanguageNote}
            </p>
          ) : null}
        </div>
      </section>

      <div
        className={
          showTopics || onFlows ? "lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-x-10" : ""
        }
      >
        {showTopics ? (
          <aside className="hidden lg:block">
            <TopicIndex topics={topicLinks} overview={overview} current={currentTopicId} />
          </aside>
        ) : onFlows ? (
          // The flows tab has no topics; its index lists the flows, each opening its guide.
          <aside className="hidden lg:block">
            <TopicIndex
              topics={flows.map((guide) => ({
                id: guide.path,
                name: messages[guide.messages].entry,
                href: guide.path,
              }))}
              current={null}
              label={messages.catalog.flowIndex}
              total={messages.guides.count(flows.length)}
            />
          </aside>
        ) : null}

        <div ref={resultsRef} className="min-w-0">
          <nav
            ref={navRef}
            aria-label={messages.nav.browse}
            className="catalog-navigation sticky top-0 z-10 border-b border-rule bg-paper/95 py-2 backdrop-blur"
          >
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <div className="flex min-w-0 max-w-full flex-1 items-center justify-between gap-1">
                <CategoryFilter
                  value={activeTab}
                  counts={codeOnly ? CODE_TAB_COUNTS : TAB_COUNTS}
                  onValueChange={(value) => updateParams({ category: value })}
                />
                <SearchJumpButton inputRef={searchInputRef} />
              </div>
              {/* The roadmap lists topics, which the flows tab has none of. */}
              {showTopics || onFlows ? null : (
                <Link
                  to="/roadmap"
                  className="group ml-auto inline-flex min-h-10 items-center gap-1 text-caption text-ink"
                >
                  <span className={`${textLinkClassName} group-hover:decoration-ink`}>
                    {messages.nav.allTopics}
                  </span>
                  <span aria-hidden="true">›</span>
                </Link>
              )}
            </div>
            {showTopics ? (
              <div className="mt-2 lg:hidden">
                <TopicPicker topics={topicLinks} overview={overview} current={currentTopicId} />
              </div>
            ) : null}
          </nav>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <p
              role="status"
              className={
                isBrowsing && category === "all" && !codeOnly
                  ? "sr-only"
                  : "text-caption text-graphite"
              }
            >
              {messages.catalog.status(total, demoCount)}
            </p>
            {onFlows ? null : (
              <div className="ml-auto flex flex-wrap items-center gap-2">
                <ThumbnailMotionToggle />
                <Button
                  aria-pressed={codeOnly}
                  onClick={() => updateParams({ code: !codeOnly })}
                  className="min-h-9 border border-rule px-3 aria-pressed:border-transparent aria-pressed:bg-marker aria-pressed:text-marker-ink"
                >
                  {messages.catalog.codeOnly}
                </Button>
              </div>
            )}
          </div>

          {total === 0 ? (
            <div className="py-20">
              <p className="text-title font-medium">
                {trimmedText
                  ? messages.search.noMatch(trimmedText)
                  : messages.catalog.emptyCategory}
              </p>
              <p className="mt-2 text-graphite">
                {codeOnly
                  ? messages.catalog.noCodeMatch
                  : trimmedText && currentScopeLabel
                    ? messages.catalog.emptyInScope(currentScopeLabel)
                    : messages.catalog.tryOtherWords}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {codeOnly ? (
                  <>
                    <Button variant="primary" onClick={() => updateParams({ code: false })}>
                      {messages.catalog.showWithoutCode}
                    </Button>
                    <Button
                      variant="quiet"
                      className="px-3 py-2"
                      onClick={() => updateParams({ text: "", category: "all", code: false })}
                    >
                      {messages.catalog.showAll}
                    </Button>
                  </>
                ) : trimmedText && currentScopeLabel ? (
                  <>
                    <Button
                      variant="primary"
                      className="max-w-full text-left"
                      onClick={() => updateParams({ category: "all" })}
                    >
                      {messages.catalog.searchInAll(trimmedText)}
                    </Button>
                    <Button
                      variant="quiet"
                      className="px-3 py-2"
                      onClick={() => updateParams({ text: "", category: "all", code: false })}
                    >
                      {messages.catalog.showAll}
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="primary"
                    onClick={() => updateParams({ text: "", category: "all", code: false })}
                  >
                    {messages.catalog.showAll}
                  </Button>
                )}
              </div>
              {problemSearch ? (
                <p className="mt-4 text-body-sm">
                  <Link to={problemSearch} className={textLinkClassName}>
                    {messages.catalog.searchByProblem(trimmedText)}
                  </Link>
                  <span aria-hidden="true" className="text-graphite">
                    {" "}
                    ›
                  </span>
                </p>
              ) : null}
              {partialResults.length > 0 ? (
                <section
                  aria-labelledby="partial-search-results"
                  className="mt-12 border-t border-rule pt-8"
                >
                  <h2 id="partial-search-results" className="text-title font-medium">
                    {messages.search.partialResults}
                  </h2>
                  <p className="mt-1.5 text-body-sm text-graphite">{messages.search.partialHint}</p>
                  <div className="mt-5">
                    <PatternGrid
                      label={messages.search.partialResults}
                      patterns={partialResults}
                      query={text}
                      returnSearch={returnSearch}
                    />
                  </div>
                </section>
              ) : null}
            </div>
          ) : onFlows ? (
            <section aria-labelledby="flows-heading" className="py-8">
              <div className="mb-5 flex items-baseline justify-between gap-4">
                <div>
                  <h2 id="flows-heading" tabIndex={-1} className="text-title font-medium">
                    {messages.sections.flows}
                  </h2>
                  <p className="mt-1.5 text-body-sm text-graphite">{messages.guides.intro}</p>
                </div>
                <span className="shrink-0 text-caption text-graphite tabular-nums">
                  {messages.guides.count(flows.length)}
                </span>
              </div>
              <FlowList label={messages.sections.flows} guides={flows} />
            </section>
          ) : isBrowsing ? (
            groups.map(({ topic, patterns, references, count }) => {
              if (count === 0) return null;
              return (
                <section
                  key={topic.id}
                  id={topicSectionId(topic.id)}
                  aria-labelledby={topicHeadingId(topic.id)}
                  className="scroll-mt-16 border-b border-rule py-8 last:border-b-0 max-lg:scroll-mt-28 max-sm:scroll-mt-0 max-sm:data-jump-up:scroll-mt-[calc(var(--catalog-navigation-height)+var(--mobile-header-height))]"
                >
                  <div className="mb-5 flex items-baseline justify-between gap-4">
                    <div>
                      <h2
                        id={topicHeadingId(topic.id)}
                        tabIndex={-1}
                        className="text-title font-medium"
                      >
                        {topicName(topic, locale)}
                      </h2>
                      <p className="mt-1.5 text-body-sm text-graphite">
                        {topicDescription(topic, locale)}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-3 text-caption text-graphite">
                      {topic.kind === "비교" && (
                        <Link to="/compare" className={textLinkClassName}>
                          {messages.catalog.comparisonIndex}
                        </Link>
                      )}
                      <span className="tabular-nums">
                        {messages.catalog.topicCount(count, topic.kind === "비교")}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-8">
                    {patterns.length > 0 ? (
                      <PatternGrid
                        label={messages.catalog.topicDemos(topicName(topic, locale))}
                        patterns={patterns}
                        query=""
                        returnSearch={returnSearch}
                      />
                    ) : null}
                    {references.length > 0 ? (
                      topic.kind === "비교" ? (
                        <ComparisonGrid
                          references={references}
                          query=""
                          returnSearch={returnSearch}
                        />
                      ) : (
                        <ReferenceList
                          references={references}
                          query=""
                          returnSearch={returnSearch}
                        />
                      )
                    ) : null}
                  </div>
                </section>
              );
            })
          ) : (
            <section aria-labelledby="search-results" className="space-y-8 py-10">
              <h2 id="search-results" className="text-title font-medium">
                {messages.catalog.searchResults}
              </h2>
              {results.length > 0 ? (
                <PatternGrid
                  label={messages.catalog.patternDemos}
                  patterns={results}
                  query={text}
                  returnSearch={returnSearch}
                />
              ) : null}
              {comparisons.length > 0 ? (
                <ComparisonGrid references={comparisons} query={text} returnSearch={returnSearch} />
              ) : null}
              {flowMatches.length > 0 ? (
                <FlowList label={messages.sections.flows} guides={flowMatches} />
              ) : null}
              {otherReferences.length > 0 ? (
                <ReferenceList
                  references={otherReferences}
                  query={text}
                  returnSearch={returnSearch}
                />
              ) : null}
            </section>
          )}
        </div>
      </div>
      <BackToTopButton headingRef={headingRef} />
    </div>
  );
}
