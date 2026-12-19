import { sourcePatternAliases } from "@/entities/pattern/i18n/catalogText";
import englishAliases from "@/entities/pattern/i18n/en/aliases.json";
import { getCategory, type PatternCategoryId } from "@/entities/pattern/model/category";
import type { Pattern } from "@/entities/pattern/model/pattern";
import { SEARCH_ALIASES } from "@/features/search-patterns/model/searchAliases";
import { patternDomainTerms } from "@/features/search-patterns/model/searchDomains";
import type { Locale } from "@/shared/i18n/locale";

export type CategoryFilter = PatternCategoryId | "all" | "status";

export function matchesCategory(pattern: Pattern, category: CategoryFilter): boolean {
  if (category === "all") return true;
  if (category === "status")
    return pattern.category === "loading" || pattern.category === "empty-error";
  return pattern.category === category;
}

export interface PatternQuery {
  readonly text: string;
  readonly category: CategoryFilter;
}

export interface SearchField {
  readonly normalized: string;
  readonly raw: string;
}

const SCORE = {
  /** A slug copied from a link or an MCP result names exactly one pattern. */
  exactSlug: 120,
  exactName: 100,
  exactAlias: 85,
  namePrefix: 80,
  nameContains: 60,
  aliasContains: 50,
  exactPrimaryDomain: 45,
  primaryDomainContains: 40,
  exactDomain: 35,
  domainContains: 30,
  summary: 25,
  description: 15,
  meta: 10,
} as const;

const FALLBACK_PENALTY = 5;
const SHORT_ASCII = /^[a-z0-9]{1,3}$/;

/**
 * Lowercases and strips whitespace, hyphens, underscores, middle dots and apostrophes so that
 * "바텀 시트", "바텀시트", "Bottom-Sheet", "확대·축소" and "What's New" compare equal.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\-_·'’]+/g, "");
}

export function toSearchField(value: string): SearchField {
  return {
    normalized: normalizeSearchText(value),
    raw: value.normalize("NFC").toLowerCase(),
  };
}

function isAsciiAlphaNum(code: number): boolean {
  return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
}

function matchesAsciiBoundary(raw: string, token: string, wholeWord: boolean): boolean {
  let index = raw.indexOf(token);
  while (index !== -1) {
    const startOk = index === 0 || !isAsciiAlphaNum(raw.charCodeAt(index - 1));
    const endIndex = index + token.length;
    const endOk =
      !wholeWord || endIndex === raw.length || !isAsciiAlphaNum(raw.charCodeAt(endIndex));
    if (startOk && endOk) return true;
    index = raw.indexOf(token, index + 1);
  }
  return false;
}

/**
 * Matches a normalized token against a field. Short ASCII acronyms (1-3 chars, e.g. "AI",
 * "OTT", "LLM", "OTP", "CTA") require ASCII word boundaries so they do not match unrelated
 * words like "Tailwind", "bottom", or "bell menu".
 */
export function matchesSearchField(
  field: SearchField,
  token: string,
  strictShortAscii = false,
): boolean {
  if (!SHORT_ASCII.test(token)) return field.normalized.includes(token);
  const wholeWord = strictShortAscii || token.length <= 2;
  return matchesAsciiBoundary(field.raw, token, wholeWord);
}

/**
 * Strips common Korean "-하기" noun suffixes and English plural endings as a fallback
 * when the exact token does not match directly.
 */
export function fallbackToken(token: string): string | null {
  if (/^[가-힣]{2,}하기$/.test(token)) return token.slice(0, -2);
  if (
    token.length < 4 ||
    !/^[a-z]+s$/.test(token) ||
    /(?:ss|is|as|ous|tus|cus|lus)$/.test(token) ||
    token === "news"
  ) {
    return null;
  }
  if (token.endsWith("ies") && token.length >= 5) return `${token.slice(0, -3)}y`;
  if (/(?:ch|sh|x|z)es$/.test(token) && token.length >= 5) return token.slice(0, -2);
  return token.slice(0, -1);
}

const englishAliasesBySlug: Readonly<Record<string, readonly string[] | undefined>> =
  englishAliases;

/**
 * All aliases and domain search terms associated with a pattern across Korean and English,
 * shared by catalog search, roadmap search and comparison guide search.
 */
export function patternSearchAliases(pattern: Pattern): readonly string[] {
  const english = englishAliasesBySlug[pattern.slug];
  const korean = sourcePatternAliases(pattern);
  const extra = SEARCH_ALIASES[pattern.slug];
  const { primary, secondary } = patternDomainTerms(pattern);
  return [
    ...pattern.aliases,
    ...(english && english !== pattern.aliases ? english : []),
    ...(korean && korean !== pattern.aliases ? korean : []),
    ...(extra ?? []),
    ...primary,
    ...secondary,
  ];
}

interface NormalizedPatternFields {
  readonly slug: SearchField;
  readonly names: readonly SearchField[];
  readonly aliases: readonly SearchField[];
  readonly primaryDomains: readonly SearchField[];
  readonly secondaryDomains: readonly SearchField[];
  readonly exampleService: SearchField | null;
  readonly exampleTitle: SearchField | null;
  readonly summary: SearchField;
  readonly description: SearchField;
  readonly meta: readonly SearchField[];
}

const normalizedFieldsCache = new WeakMap<Pattern, NormalizedPatternFields>();

function getNormalizedFields(pattern: Pattern): NormalizedPatternFields {
  const cached = normalizedFieldsCache.get(pattern);
  if (cached) return cached;

  const english = englishAliasesBySlug[pattern.slug];
  const korean = sourcePatternAliases(pattern);
  const extra = SEARCH_ALIASES[pattern.slug];
  const rawAliases = [
    ...pattern.aliases,
    ...(english && english !== pattern.aliases ? english : []),
    ...(korean && korean !== pattern.aliases ? korean : []),
    ...(extra ?? []),
  ];
  const category = getCategory(pattern.category);
  const domainTerms = patternDomainTerms(pattern);
  const fields: NormalizedPatternFields = {
    slug: toSearchField(pattern.slug),
    names: [pattern.name, pattern.nameKo].map(toSearchField),
    aliases: rawAliases.map(toSearchField),
    primaryDomains: [category.label, category.labelKo, ...domainTerms.primary].map(toSearchField),
    secondaryDomains: domainTerms.secondary.map(toSearchField),
    exampleService: pattern.example ? toSearchField(pattern.example.service) : null,
    exampleTitle: pattern.example ? toSearchField(pattern.example.title) : null,
    summary: toSearchField(pattern.summary),
    description: toSearchField(pattern.description),
    meta: pattern.tags.map(toSearchField),
  };
  normalizedFieldsCache.set(pattern, fields);
  return fields;
}

function scoreExactToken(fields: NormalizedPatternFields, token: string): number {
  if (fields.slug.normalized === token) return SCORE.exactSlug;
  if (fields.names.some((name) => name.normalized === token)) return SCORE.exactName;
  if (fields.aliases.some((alias) => alias.normalized === token)) return SCORE.exactAlias;
  if (fields.names.some((name) => name.normalized.startsWith(token))) return SCORE.namePrefix;

  if (fields.names.some((name) => matchesSearchField(name, token))) return SCORE.nameContains;
  if (fields.aliases.some((alias) => matchesSearchField(alias, token))) return SCORE.aliasContains;
  if (matchesSearchField(fields.slug, token)) return SCORE.aliasContains;
  if (fields.exampleService && matchesSearchField(fields.exampleService, token))
    return SCORE.aliasContains;

  if (fields.primaryDomains.some((domain) => domain.normalized === token))
    return SCORE.exactPrimaryDomain;
  if (fields.primaryDomains.some((domain) => matchesSearchField(domain, token)))
    return SCORE.primaryDomainContains;
  if (fields.secondaryDomains.some((domain) => domain.normalized === token))
    return SCORE.exactDomain;
  if (fields.secondaryDomains.some((domain) => matchesSearchField(domain, token)))
    return SCORE.domainContains;

  if (matchesSearchField(fields.summary, token, true)) return SCORE.summary;
  if (fields.exampleTitle && matchesSearchField(fields.exampleTitle, token, true))
    return SCORE.summary;
  if (matchesSearchField(fields.description, token, true)) return SCORE.description;

  if (fields.meta.some((value) => matchesSearchField(value, token, true))) return SCORE.meta;

  return 0;
}

function scoreToken(fields: NormalizedPatternFields, token: string): number {
  const direct = scoreExactToken(fields, token);
  const fallback = fallbackToken(token);
  if (!fallback) return direct;
  const fallbackScore = scoreExactToken(fields, fallback);
  if (fallbackScore === 0) return direct;
  return Math.max(direct, Math.max(1, fallbackScore - FALLBACK_PENALTY));
}

function matchesTokenWithFallback(field: SearchField, token: string): boolean {
  if (matchesSearchField(field, token)) return true;
  const fallback = fallbackToken(token);
  return fallback !== null && matchesSearchField(field, fallback);
}

/**
 * Filters patterns by category and free text.
 *
 * Every whitespace-separated token must match some field (AND search).
 * Results are ranked by how strongly they match; multi-word queries add a phrase bonus
 * so exact name and alias matches rank above scattered token hits. Ties keep catalog order.
 */
export function searchPatterns(patterns: readonly Pattern[], query: PatternQuery): Pattern[] {
  const inCategory = patterns.filter((pattern) => matchesCategory(pattern, query.category));

  const tokens = query.text.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  if (tokens.length === 0) return inCategory;

  // A query typed with spaces ("modal dialog") also scores as one contiguous phrase.
  const phrase = tokens.join("");

  return inCategory
    .map((pattern) => {
      const fields = getNormalizedFields(pattern);
      const tokenScores = tokens.map((token) => scoreToken(fields, token));
      if (!tokenScores.every((score) => score > 0)) return { pattern, score: 0 };
      const phraseScore = tokens.length > 1 ? scoreToken(fields, phrase) : 0;
      const score = tokenScores.reduce((sum, value) => sum + value, 0) + phraseScore;
      return { pattern, score };
    })
    .filter(({ score }) => score > 0)
    .toSorted((left, right) => right.score - left.score)
    .map(({ pattern }) => pattern);
}

/**
 * Suggests close partial matches when a multi-word AND search returns no results.
 * Single-token queries return nothing so unrelated suggestions do not appear.
 */
export function searchPartialPatterns(
  patterns: readonly Pattern[],
  query: PatternQuery,
  limit = 6,
): Pattern[] {
  const tokens = query.text.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  if (tokens.length < 2 || limit <= 0) return [];

  const inCategory = patterns.filter((pattern) => matchesCategory(pattern, query.category));
  return inCategory
    .map((pattern) => {
      const fields = getNormalizedFields(pattern);
      const tokenScores = tokens.map((token) => scoreToken(fields, token));
      const matchedCount = tokenScores.filter((score) => score > 0).length;
      if (matchedCount === 0) return { pattern, matchedCount: 0, score: 0 };
      const score = tokenScores.reduce((sum, value) => sum + value, 0);
      return { pattern, matchedCount, score };
    })
    .filter(({ matchedCount }) => matchedCount > 0)
    .toSorted((left, right) => right.matchedCount - left.matchedCount || right.score - left.score)
    .slice(0, limit)
    .map(({ pattern }) => pattern);
}

interface HintCandidate {
  readonly label: string;
  readonly field: SearchField;
  readonly priority: number;
}

function hintCandidatesFor(pattern: Pattern, locale: Locale): readonly HintCandidate[] {
  const english = englishAliasesBySlug[pattern.slug] ?? [];
  const korean = sourcePatternAliases(pattern) ?? [];
  const extra = SEARCH_ALIASES[pattern.slug] ?? [];
  const category = getCategory(pattern.category);
  const { primary, secondary } = patternDomainTerms(pattern);
  const categoryLabels =
    locale === "en" ? [category.label, category.labelKo] : [category.labelKo, category.label];

  const groups: readonly (readonly string[])[] = [
    pattern.aliases,
    extra,
    locale === "en" ? korean : english,
    [...categoryLabels, ...primary],
    secondary,
  ];

  const seen = new Set<string>();
  const candidates: HintCandidate[] = [];
  for (const [priority, terms] of groups.entries()) {
    for (const term of terms) {
      const field = toSearchField(term);
      if (!field.normalized || seen.has(field.normalized)) continue;
      seen.add(field.normalized);
      candidates.push({ label: term, field, priority });
    }
  }
  return candidates;
}

function rankCandidateForTokens(
  candidate: HintCandidate,
  tokens: readonly string[],
  phrase: string,
): number {
  const exactPhrase = candidate.field.normalized === phrase ? 1000 : 0;
  const containsPhrase =
    exactPhrase === 0 && tokens.length > 1 && matchesTokenWithFallback(candidate.field, phrase)
      ? 500
      : 0;
  let exactTokenHits = 0;
  let tokenHits = 0;
  for (const token of tokens) {
    if (candidate.field.normalized === token) {
      exactTokenHits += 1;
      tokenHits += 1;
    } else if (matchesTokenWithFallback(candidate.field, token)) {
      tokenHits += 1;
    }
  }
  if (exactPhrase === 0 && containsPhrase === 0 && tokenHits === 0) return 0;
  return (
    exactPhrase +
    containsPhrase +
    tokenHits * 100 +
    exactTokenHits * 40 -
    candidate.priority * 8 -
    Math.min(candidate.label.length, 30) * 0.2
  );
}

/**
 * Returns a concise matched alias or domain label when the search query does not already
 * appear in the card's or palette row's visible text, so visitors see why a pattern matched.
 */
export function patternMatchHint(
  pattern: Pattern,
  query: string,
  locale: Locale,
  visibleTexts: readonly (string | null | undefined)[],
): string | null {
  const tokens = query.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  if (tokens.length === 0) return null;

  const visibleFields = visibleTexts
    .filter((text): text is string => Boolean(text))
    .map(toSearchField);
  const missingTokens = tokens.filter(
    (token) => !visibleFields.some((field) => matchesTokenWithFallback(field, token)),
  );
  if (missingTokens.length === 0) return null;

  const phrase = tokens.join("");
  const candidates = hintCandidatesFor(pattern, locale);

  // First try a single label that matches the full phrase or covers every missing token.
  let bestFull: { readonly label: string; readonly score: number } | null = null;
  for (const candidate of candidates) {
    const coversAllMissing = missingTokens.every((token) =>
      matchesTokenWithFallback(candidate.field, token),
    );
    const matchesPhrase = tokens.length > 1 && matchesTokenWithFallback(candidate.field, phrase);
    if (!coversAllMissing && !matchesPhrase) continue;
    const score = rankCandidateForTokens(candidate, tokens, phrase);
    if (!bestFull || score > bestFull.score) bestFull = { label: candidate.label, score };
  }
  if (bestFull) return bestFull.label;

  // For compound queries (e.g. "어드민 표"), pick up to two distinct labels covering missing tokens.
  const picked: string[] = [];
  const remaining = [...missingTokens];
  while (remaining.length > 0 && picked.length < 2) {
    let best: { readonly candidate: HintCandidate; readonly score: number } | null = null;
    for (const candidate of candidates) {
      if (picked.includes(candidate.label)) continue;
      const score = rankCandidateForTokens(candidate, remaining, remaining.join(""));
      if (score > 0 && (!best || score > best.score)) best = { candidate, score };
    }
    if (!best) break;
    picked.push(best.candidate.label);
    for (let index = remaining.length - 1; index >= 0; index -= 1) {
      if (matchesTokenWithFallback(best.candidate.field, remaining[index]!)) {
        remaining.splice(index, 1);
      }
    }
  }

  return picked.length > 0 ? picked.join(" · ") : null;
}
