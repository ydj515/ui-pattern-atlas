import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router";

import { findPatternBySlug, PATTERNS } from "@/entities/pattern/catalog";
import {
  patternHeadword,
  patternPath,
  patternSecondaryName,
  type GuideLoader,
  type Pattern,
  type PatternGuide,
} from "@/entities/pattern/model/pattern";

import { localizePattern } from "@/entities/pattern/i18n/catalogText";
import { CopyPageButton } from "@/features/copy-page/ui/CopyPageButton";
import { savedPatternsStore } from "@/features/save-patterns/model/useSavedPatterns";
import { FavoriteButton } from "@/features/save-patterns/ui/FavoriteButton";
import { DemoPanel } from "@/widgets/pattern-detail/ui/DemoPanel";
import { useLocale, type Locale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { BackToTopButton } from "@/shared/ui/BackToTopButton";
import {
  InlineLinks,
  OutlineLinks,
  PageOutline,
  SectionAnchor,
} from "@/shared/ui/page-outline/PageOutline";
import { Button } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

const GUIDE_SECTIONS = [
  { id: "when-to-use", label: "When to use" },
  { id: "when-not-to-use", label: "When not to use" },
  { id: "alternatives", label: "Alternatives" },
  { id: "accessibility", label: "Accessibility" },
] as const;

/** The demo area (preview and code tabs) heads the section list. */
const PREVIEW_ID = "preview";

type SectionId = typeof PREVIEW_ID | (typeof GUIDE_SECTIONS)[number]["id"];

function Section({ id, children }: { readonly id: SectionId; readonly children: ReactNode }) {
  const label = GUIDE_SECTIONS.find((section) => section.id === id)?.label;
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-20">
      <h2 id={`${id}-heading`} className="text-title font-medium">
        <SectionAnchor id={id}>{label}</SectionAnchor>
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Up to three other entries from the same topic, starting after this one in catalog order. */
function similarPatterns(pattern: Pattern, locale: Locale): readonly Pattern[] {
  const topic = PATTERNS.filter((candidate) => candidate.category === pattern.category);
  const index = topic.findIndex((candidate) => candidate.slug === pattern.slug);
  return [...topic.slice(index + 1), ...topic.slice(0, Math.max(index, 0))]
    .slice(0, 3)
    .map((candidate) => localizePattern(candidate, locale));
}

function similarLinks(similar: readonly Pattern[], locale: Locale) {
  return similar.map((pattern) => ({
    to: patternPath(pattern),
    label: patternHeadword(pattern, locale),
  }));
}

function SectionNavigation({ similar }: { readonly similar: readonly Pattern[] }) {
  const locale = useLocale();
  const messages = useMessages();
  const sections = [{ id: PREVIEW_ID, label: messages.detail.preview }, ...GUIDE_SECTIONS];
  return (
    <PageOutline sections={sections}>
      <OutlineLinks label={messages.detail.similar} links={similarLinks(similar, locale)} />
    </PageOutline>
  );
}

/** The same links as the desktop rail, as one line at the end of the page on narrow screens. */
function SimilarLine({ similar }: { readonly similar: readonly Pattern[] }) {
  const locale = useLocale();
  const messages = useMessages();
  return <InlineLinks label={messages.detail.similar} links={similarLinks(similar, locale)} />;
}

const markers = {
  do: {
    className: "text-positive",
    path: "M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z",
  },
  dont: {
    className: "text-negative",
    path: "M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z",
  },
} as const;

function GuidanceList({
  items,
  tone,
}: {
  readonly items: readonly string[];
  readonly tone: keyof typeof markers;
}) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-body">
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className={`mt-1.5 size-4 shrink-0 ${markers[tone].className}`}
          >
            <path d={markers[tone].path} />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

function EntryLine({ term, children }: { readonly term: string; readonly children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-6">
      <dt className="text-caption text-graphite sm:pt-0.5">{term}</dt>
      <dd className="text-ink/80">{children}</dd>
    </div>
  );
}

const guides = new Map<GuideLoader, PatternGuide>();

type GuideState =
  | { readonly status: "ready"; readonly guide: PatternGuide }
  | { readonly status: "loading" | "failed"; readonly guide?: never };

/** Loads an entry's guidance once per page; pages seen before render it right away. */
function usePatternGuide(load: GuideLoader): GuideState & { readonly retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<GuideState & { readonly load: GuideLoader }>(() => {
    const guide = guides.get(load);
    return guide ? { load, status: "ready", guide } : { load, status: "loading" };
  });

  useEffect(() => {
    if (guides.has(load)) return;
    let active = true;
    load().then(
      (guide) => {
        guides.set(load, guide);
        if (active) setState({ load, status: "ready", guide });
      },
      () => {
        if (active) setState({ load, status: "failed" });
      },
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const cached = guides.get(load);
  const current: GuideState =
    state.load === load
      ? state
      : cached
        ? { status: "ready", guide: cached }
        : { status: "loading" };
  return {
    ...current,
    retry: () => {
      setState({ load, status: "loading" });
      setAttempt((count) => count + 1);
    },
  };
}

/** Full guidance page for a single pattern, laid out like a dictionary entry. */
export function PatternDetail({ pattern }: { readonly pattern: Pattern }) {
  const locale = useLocale();
  const messages = useMessages();
  const secondaryName = patternSecondaryName(pattern, locale);
  const { hash } = useLocation();
  const { status, guide, retry } = usePatternGuide(pattern.loadGuide);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const similar = similarPatterns(pattern, locale);
  // Opening a pattern puts it first in the recently viewed list.
  useEffect(() => {
    savedPatternsStore.recordVisit(pattern.slug);
  }, [pattern.slug]);
  // The sections arrive after the first render on a fresh visit, so a link to one of them
  // (e.g. #accessibility) lands only once they exist.
  const arrivedLate = useRef(status !== "ready");
  useEffect(() => {
    if (status !== "ready" || !arrivedLate.current) return;
    arrivedLate.current = false;
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView();
  }, [status, hash]);
  return (
    <div className="grid grid-cols-1 gap-x-16 lg:grid-cols-[minmax(0,1fr)_11rem]">
      <article className="min-w-0">
        <header className="pb-10">
          <div className="grid gap-y-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-start sm:gap-x-6 sm:gap-y-6">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1"
            >
              <span className="text-display font-semibold">{patternHeadword(pattern, locale)}</span>
              {secondaryName ? (
                <>
                  {" "}
                  <span className="text-headword text-graphite">{secondaryName}</span>
                </>
              ) : null}
            </h1>
            <p className="text-lead sm:col-span-2 sm:row-start-2">{pattern.description}</p>
            <div className="flex flex-wrap items-start gap-2 justify-self-start sm:col-start-2 sm:row-start-1 sm:justify-self-end">
              <FavoriteButton
                slug={pattern.slug}
                name={patternHeadword(pattern, locale)}
                variant="page"
              />
              <CopyPageButton pattern={pattern} />
            </div>
          </div>
          {/* The live demo sits with the definition, so it needs no heading of its own. */}
          <section
            id={PREVIEW_ID}
            aria-label={messages.detail.preview}
            className="mt-8 scroll-mt-20"
          >
            <DemoPanel pattern={pattern} />
          </section>
          {/* Like the synonym and etymology lines under a dictionary headword: ruled, not boxed,
              so it never reads as another surface next to the preview. */}
          {pattern.example || pattern.aliases.length > 0 || guide?.origin ? (
            <dl className="mt-6 divide-y divide-rule border-y border-rule text-body-sm">
              {pattern.example ? (
                <EntryLine term={messages.detail.serviceExample}>
                  <p className="font-medium text-ink">
                    {pattern.example.service} · {pattern.example.title}
                  </p>
                  <p className="mt-0.5 text-caption text-graphite">
                    {messages.detail.reconstructedExample}
                  </p>
                  {guide?.example ? (
                    <p className="mt-2">
                      {guide.example.commentary}{" "}
                      <a
                        href={guide.example.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={textLinkClassName}
                      >
                        {guide.example.sourceLabel}
                      </a>
                    </p>
                  ) : null}
                </EntryLine>
              ) : null}
              {pattern.aliases.length > 0 ? (
                <EntryLine term={messages.detail.aliases}>{pattern.aliases.join(", ")}</EntryLine>
              ) : null}
              {guide?.origin ? (
                <EntryLine term={messages.detail.origin}>{guide.origin}</EntryLine>
              ) : null}
            </dl>
          ) : null}
        </header>

        {guide ? (
          <div className="space-y-12">
            <div className="grid gap-y-12 lg:grid-cols-2 lg:gap-x-8">
              <Section id="when-to-use">
                <GuidanceList items={guide.whenToUse} tone="do" />
              </Section>
              <Section id="when-not-to-use">
                <GuidanceList items={guide.whenNotToUse} tone="dont" />
              </Section>
            </div>

            <Section id="alternatives">
              <dl className="divide-y divide-rule border-y border-rule">
                {guide.alternatives.map((alternative) => {
                  const target = alternative.slug ? findPatternBySlug(alternative.slug) : undefined;
                  return (
                    <div
                      key={alternative.name}
                      className="grid gap-1 py-3 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6"
                    >
                      <dt className="font-medium">
                        {target ? (
                          <Link to={patternPath(target)} className={textLinkClassName}>
                            {alternative.name}
                          </Link>
                        ) : (
                          <>
                            {alternative.name}{" "}
                            <span className="text-caption font-normal text-graphite">
                              {messages.detail.planned}
                            </span>
                          </>
                        )}
                      </dt>
                      <dd className="text-graphite">{alternative.reason}</dd>
                    </div>
                  );
                })}
              </dl>
            </Section>

            <Section id="accessibility">
              <ul className="list-disc space-y-3 pl-5 text-body">
                {guide.accessibility.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Section>
          </div>
        ) : status === "failed" ? (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-body text-graphite">
            {messages.detail.guideFailed}
            <Button onClick={retry}>{messages.detail.retry}</Button>
          </div>
        ) : (
          <div aria-busy="true" aria-label={messages.detail.guideLoading} />
        )}

        <SimilarLine similar={similar} />
      </article>

      <SectionNavigation similar={similar} />
      <BackToTopButton headingRef={headingRef} />
    </div>
  );
}
