import { useEffect, useId, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { localizePattern } from "@/entities/pattern/i18n/catalogText";
import { patternHeadword, patternSecondaryName } from "@/entities/pattern/model/pattern";
import { CompareToggle } from "@/features/compare-patterns/ui/CompareToggle";
import { fetchRecommendations } from "@/features/recommend-patterns/api/fetchRecommendations";
import { FavoriteButton } from "@/features/save-patterns/ui/FavoriteButton";
import {
  MAX_PROBLEM_LENGTH,
  type RecommendedComparison,
  type RecommendedGuide,
  type RecommendedPattern,
  type RecommendResult,
} from "@/shared/api/recommendations";
import { useLocale, type Locale } from "@/shared/i18n/locale";
import { normalizeSearchText, WORD_SEPARATORS } from "@/shared/lib/searchText";
import { useMessages, type Messages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

/** How many candidates to ask for; enough to compare, few enough to read through. */
const CANDIDATE_LIMIT = 6;

/** A site address from the server, as a route inside this language's router. */
function routePath(url: string): string {
  const { pathname } = new URL(url, "https://atlas.invalid");
  return pathname.replace(/^\/en(?=\/|$)/, "") || "/";
}

/**
 * The matched terms as the user typed them. The server reports each word and each joined pair
 * of neighbouring words in folded form ("입력할내용이"); a pair reads as the two words again, and
 * a word already inside a shown pair is not repeated.
 */
export function matchedPhrases(problem: string, matched: readonly string[]): string[] {
  const words = problem.split(WORD_SEPARATORS).filter(Boolean);
  const folded = words.map(normalizeSearchText);
  const phrases = matched.map((term) => {
    const single = folded.indexOf(term);
    if (single !== -1) return { text: words[single] ?? term, covers: [single] };
    const pair = folded.findIndex((word, index) => `${word}${folded[index + 1] ?? ""}` === term);
    if (pair !== -1 && pair + 1 < words.length)
      return { text: `${words[pair]} ${words[pair + 1]}`, covers: [pair, pair + 1] };
    return { text: term, covers: [] };
  });
  const inPairs = new Set(
    phrases.filter((phrase) => phrase.covers.length === 2).flatMap((phrase) => phrase.covers),
  );
  return [
    ...new Set(
      phrases
        .filter(
          (phrase) => phrase.covers.length !== 1 || !inPairs.has(phrase.covers[0] ?? Number.NaN),
        )
        .map((phrase) => phrase.text),
    ),
  ];
}

type Lookup =
  | { readonly key: string; readonly status: "done"; readonly result: RecommendResult }
  | { readonly key: string; readonly status: "failed" };

/** Candidates for the problem in the address, fetched again when it or the language changes. */
function useRecommendations(problem: string, locale: Locale) {
  const [attempt, setAttempt] = useState(0);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const key = `${locale}\n${attempt}\n${problem}`;

  useEffect(() => {
    if (!problem) return;
    const controller = new AbortController();
    fetchRecommendations(
      { problem, language: locale, limit: CANDIDATE_LIMIT },
      controller.signal,
    ).then(
      (result) => setLookup({ key, status: "done", result }),
      () => {
        if (!controller.signal.aborted) setLookup({ key, status: "failed" });
      },
    );
    return () => controller.abort();
  }, [key, problem, locale]);

  const current = lookup?.key === key ? lookup : null;
  return {
    status: !problem ? "idle" : (current?.status ?? "loading"),
    result: current?.status === "done" ? current.result : null,
    retry: () => setAttempt((value) => value + 1),
  } as const;
}

function List({ items }: { readonly items: readonly string[] }) {
  return (
    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-body-sm text-ink marker:text-subtle">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

function CandidateCard({
  candidate,
  problem,
  messages,
}: {
  readonly candidate: RecommendedPattern;
  readonly problem: string;
  readonly messages: Messages["problems"];
}) {
  const locale = useLocale();
  const headingId = useId();
  const entry = findPatternBySlug(candidate.slug);
  const pattern = entry ? localizePattern(entry, locale) : undefined;
  const headword = pattern ? patternHeadword(pattern, locale) : candidate.name;
  const secondary = pattern ? patternSecondaryName(pattern, locale) : null;

  return (
    <article aria-labelledby={headingId} className="rounded-surface border border-rule p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 id={headingId} className="text-headword font-semibold">
            <Link to={routePath(candidate.url)} className="hover:underline">
              {headword}
            </Link>
          </h3>
          {secondary ? <p className="text-caption text-graphite">{secondary}</p> : null}
        </div>
        <div className="flex shrink-0">
          <FavoriteButton slug={candidate.slug} name={headword} />
          <CompareToggle slug={candidate.slug} name={headword} />
        </div>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-micro text-graphite">
        <span>{candidate.kind === "concept" ? messages.concept : messages.component}</span>
        <span aria-hidden="true">·</span>
        <span>{candidate.topic}</span>
        <span aria-hidden="true">·</span>
        <span>{candidate.copyReady ? messages.copyReady : messages.noCode}</span>
      </p>
      <p className="mt-3 text-body-sm text-ink">{candidate.summary}</p>
      {candidate.matched.length > 0 ? (
        <p className="mt-2 text-caption text-graphite">
          {messages.matched}: {matchedPhrases(problem, candidate.matched).join(", ")}
        </p>
      ) : null}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {candidate.whenToUse.length > 0 ? (
          <div>
            <h4 className="text-caption font-medium text-graphite">{messages.whenToUse}</h4>
            <List items={candidate.whenToUse} />
          </div>
        ) : null}
        {candidate.whenNotToUse.length > 0 ? (
          <div>
            <h4 className="text-caption font-medium text-graphite">{messages.whenNotToUse}</h4>
            <List items={candidate.whenNotToUse} />
          </div>
        ) : null}
      </div>
      {candidate.alternatives.length > 0 ? (
        <div className="mt-4">
          <h4 className="text-caption font-medium text-graphite">{messages.alternatives}</h4>
          <ul className="mt-1.5 space-y-1 text-body-sm">
            {candidate.alternatives.map((alternative) => (
              <li key={alternative.name}>
                {alternative.url ? (
                  <Link to={routePath(alternative.url)} className={textLinkClassName}>
                    {alternative.name}
                  </Link>
                ) : (
                  <span className="text-ink">
                    {alternative.name}{" "}
                    <span className="text-caption text-graphite">({messages.notInCatalog})</span>
                  </span>
                )}
                <span className="text-graphite"> · {alternative.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}

function ComparisonList({
  comparisons,
  heading,
}: {
  readonly comparisons: readonly RecommendedComparison[];
  readonly heading: string;
}) {
  return (
    <section aria-labelledby="problem-comparisons" className="border-t border-rule py-8">
      <h2 id="problem-comparisons" className="text-title font-medium">
        {heading}
      </h2>
      <ul className="mt-4 space-y-4">
        {comparisons.map((comparison) => (
          <li key={comparison.slug}>
            <Link to={routePath(comparison.url)} className={`${textLinkClassName} text-body-sm`}>
              {comparison.title}
            </Link>
            <p className="mt-1 text-body-sm text-graphite">{comparison.decide.question}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function GuideList({
  guides,
  messages,
}: {
  readonly guides: readonly RecommendedGuide[];
  readonly messages: Messages["problems"];
}) {
  return (
    <section aria-labelledby="problem-guides" className="border-t border-rule py-8">
      <h2 id="problem-guides" className="text-title font-medium">
        {messages.guides}
      </h2>
      <ul className="mt-4 space-y-6">
        {guides.map((guide) => (
          <li key={guide.slug}>
            <Link to={routePath(guide.url)} className={`${textLinkClassName} text-body-sm`}>
              {guide.title}
            </Link>
            <p className="mt-1 text-body-sm text-graphite">{guide.situation}</p>
            <ul className="mt-2 space-y-1.5 text-body-sm">
              {guide.rules.map((rule) => (
                <li key={`${rule.when.join("|")}-${rule.choose}`}>
                  <span className="text-graphite">{rule.when.join(", ")}</span>
                  <span aria-hidden="true" className="text-graphite">
                    {" "}
                    →{" "}
                  </span>
                  <span className="sr-only">, {messages.choose}: </span>
                  <span className="font-medium text-ink">{rule.choose}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Results({
  result,
  messages,
}: {
  readonly result: RecommendResult;
  readonly messages: Messages["problems"];
}) {
  if (result.candidates.length === 0)
    return (
      <section aria-labelledby="problem-results" className="border-t border-rule py-8">
        <h2 id="problem-results" className="text-title font-medium">
          {messages.empty}
        </h2>
        <p className="mt-2 text-body-sm text-graphite">{messages.emptyHelp}</p>
        <p className="mt-4 text-caption">
          <Link to="/" className={textLinkClassName}>
            {messages.browseCatalog}
          </Link>
        </p>
      </section>
    );

  return (
    <>
      <section aria-labelledby="problem-results" className="border-t border-rule py-8">
        <h2 id="problem-results" className="text-title font-medium">
          {messages.results(result.candidates.length)}
        </h2>
        <p className="mt-2 text-caption text-graphite">{messages.order}</p>
        {result.hint ? (
          <p role="note" className="mt-3 rounded-control bg-field px-3 py-2 text-caption text-ink">
            {messages.weak}
          </p>
        ) : null}
        <ol className="mt-6 space-y-5">
          {result.candidates.map((candidate) => (
            <li key={candidate.slug}>
              <CandidateCard candidate={candidate} problem={result.problem} messages={messages} />
            </li>
          ))}
        </ol>
      </section>
      {result.questions && result.questions.length > 0 ? (
        <section aria-labelledby="problem-questions" className="border-t border-rule py-8">
          <h2 id="problem-questions" className="text-title font-medium">
            {messages.questions}
          </h2>
          <List items={result.questions} />
        </section>
      ) : null}
      {result.comparisons && result.comparisons.length > 0 ? (
        <ComparisonList comparisons={result.comparisons} heading={messages.comparisons} />
      ) : null}
      {result.guides && result.guides.length > 0 ? (
        <GuideList guides={result.guides} messages={messages} />
      ) : null}
    </>
  );
}

/**
 * Finds patterns from a problem in the user's words, with what decides between them. The
 * candidates come from the server (`/api/recommend`), which answers as MCP `recommend_patterns`
 * does; the problem lives in the address (`?q=`) so a search can be shared or reopened.
 */
export function ProblemFinderPage() {
  const locale = useLocale();
  const messages = useMessages().problems;
  const [searchParams, setSearchParams] = useSearchParams();
  const problem = (searchParams.get("q") ?? "").trim().slice(0, MAX_PROBLEM_LENGTH);
  const [draft, setDraft] = useState(problem);
  const [syncedProblem, setSyncedProblem] = useState(problem);
  if (problem !== syncedProblem) {
    setSyncedProblem(problem);
    setDraft(problem);
  }
  const { status, result, retry } = useRecommendations(problem, locale);
  const inputId = useId();
  const hintId = useId();

  function search(text: string) {
    const next = text.trim();
    if (!next) return;
    setDraft(next);
    setSearchParams({ q: next });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search(draft);
  }

  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${messages.title} · UI Pattern Atlas`}</title>
      <header className="pb-8">
        <h1 className="text-display font-semibold">{messages.title}</h1>
        <p className="mt-2 text-body-sm text-graphite">{messages.intro}</p>
      </header>

      <form role="search" onSubmit={submit} className="pb-8">
        <label htmlFor={inputId} className="text-caption font-medium text-ink">
          {messages.label}
        </label>
        <textarea
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            // Enter searches; Shift+Enter and an IME still composing a syllable keep typing.
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.currentTarget.form?.requestSubmit();
            }
          }}
          maxLength={MAX_PROBLEM_LENGTH}
          rows={3}
          placeholder={messages.placeholder}
          aria-describedby={hintId}
          className="mt-2 block w-full resize-y rounded-input border border-rule-strong bg-paper px-4 py-3 text-body text-ink placeholder:text-subtle focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p id={hintId} className="text-caption text-graphite">
            {messages.privacy} {messages.tooLong(MAX_PROBLEM_LENGTH)}
          </p>
          <Button type="submit" variant="primary" disabled={!draft.trim()}>
            {messages.submit}
          </Button>
        </div>
        <div className="mt-5">
          <p className="text-caption text-graphite">{messages.examplesLabel}</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {messages.examples.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => search(example)}
                  className="rounded-full border border-rule bg-field px-3 py-1 text-left text-caption text-ink hover:border-rule-strong"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </form>

      <div aria-live="polite" aria-busy={status === "loading"}>
        {status === "loading" ? (
          <p className="border-t border-rule py-8 text-body-sm text-graphite">{messages.loading}</p>
        ) : null}
        {status === "failed" ? (
          <div role="alert" className="border-t border-rule py-8">
            <p className="text-body-sm text-ink">{messages.failed}</p>
            <Button className="mt-3" onClick={retry}>
              {messages.retry}
            </Button>
          </div>
        ) : null}
        {result ? <Results result={result} messages={messages} /> : null}
      </div>
    </div>
  );
}
