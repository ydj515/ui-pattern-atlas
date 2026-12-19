import type {
  Bilingual,
  CatalogLanguage,
  CatalogFlowGuide,
  CatalogFlowRule,
  CatalogFlowWhen,
  CatalogPattern,
  CatalogSources,
  McpCatalog,
} from "@/server/mcp/catalogSchema";
import {
  AUDIT_FOCUS_IDS,
  auditPageText,
  MAX_PAGE_LENGTH,
  planPageText,
  REVIEW_STEPS,
  type AuditFocus,
} from "@/server/mcp/prompts";

export interface ToolContext {
  readonly catalog: McpCatalog;
  /** Source files of a component pattern, or null when it has none. */
  readonly loadSources: (slug: string) => Promise<CatalogSources | null>;
  /** Site origin for absolute links, e.g. `https://ui-pattern-atlas.pages.dev`. */
  readonly origin: string;
}

export interface ToolResult {
  readonly text: string;
  readonly isError?: boolean;
}

/** Bad arguments are reported to the model as a tool error it can correct, not a protocol error. */
class ToolInputError extends Error {}

type ToolArguments = Readonly<Record<string, unknown>>;

interface ToolDefinition {
  readonly name: string;
  readonly title: string;
  readonly description: string;
  readonly inputSchema: Readonly<Record<string, unknown>>;
  readonly run: (args: ToolArguments, context: ToolContext) => Promise<ToolResult> | ToolResult;
}

const LANGUAGE_SCHEMA = {
  type: "string",
  enum: ["ko", "en"],
  description: "Language of names, summaries and guidance. Defaults to ko.",
} as const;

const DEFAULT_SEARCH_LIMIT = 8;
const MAX_SEARCH_LIMIT = 20;
const MAX_QUERY_LENGTH = 500;

function readString(args: ToolArguments, key: string): string | undefined {
  const value = args[key];
  if (value === undefined) return undefined;
  if (typeof value !== "string") throw new ToolInputError(`"${key}" must be a string.`);
  return value.trim();
}

function requireString(args: ToolArguments, key: string): string {
  const value = readString(args, key);
  if (!value) throw new ToolInputError(`"${key}" is required.`);
  return value;
}

function readLanguage(args: ToolArguments): CatalogLanguage {
  const value = readString(args, "language") ?? "ko";
  if (value !== "ko" && value !== "en") throw new ToolInputError('"language" must be ko or en.');
  return value;
}

function readLimit(args: ToolArguments): number {
  const value = args["limit"];
  if (value === undefined) return DEFAULT_SEARCH_LIMIT;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1)
    throw new ToolInputError('"limit" must be a positive integer.');
  return Math.min(value, MAX_SEARCH_LIMIT);
}

function siteUrl(context: ToolContext, language: CatalogLanguage, path: string): string {
  return `${context.origin}${language === "en" ? "/en" : ""}${path}`;
}

function json(value: unknown): ToolResult {
  return { text: JSON.stringify(value, null, 2) };
}

/**
 * Same folding as the site search: "바텀 시트", "바텀시트" and "Bottom-Sheet" compare equal, and
 * so do "확대·축소" and "확대축소" or "What's New" and "whats new".
 */
function normalize(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\-_·'’]+/g, "");
}

/**
 * Words every page description has. Left in, "결제 페이지" would rank pagination next to the
 * payment patterns. They still join their neighbour, so "첫 화면" and "페이지 번호" find the
 * patterns with those names.
 */
const STOP_WORDS = new Set([
  "화면",
  "페이지",
  "page",
  "screen",
  "a",
  "an",
  "and",
  "the",
  "with",
  "my",
  "our",
  "your",
  "to",
  "of",
  "for",
  "in",
  "on",
  "is",
  "it",
  "are",
  "be",
  "can",
  "do",
  "if",
  "when",
  // Every entry is UI; these would only find the few with "UI" in the name.
  "ui",
  "ux",
]);

const SPLIT_WORDS = /[\s,.;:!?/()[\]{}"'·・、。]+/;

/** Splits free text, including a whole page description, into search words. */
function tokenize(query: string): string[] {
  return [
    ...new Set(
      query
        .split(SPLIT_WORDS)
        .map(normalize)
        .filter((word) => word && !STOP_WORDS.has(word)),
    ),
  ];
}

/** The words of a query, and each pair of neighbours joined, stop words included. */
interface QueryTerms {
  readonly words: readonly string[];
  readonly pairs: readonly string[];
}

function queryTerms(query: string): QueryTerms {
  const all = query.split(SPLIT_WORDS).map(normalize).filter(Boolean);
  const pairs = all.slice(1).map((word, index) => `${all[index]}${word}`);
  return { words: tokenize(query), pairs: [...new Set(pairs)] };
}

/**
 * Korean particles, longest first. "버튼이" or "입력창을" also searches as "버튼" or "입력창", so
 * a summary or an exact alias can match, not only a name the word happens to contain.
 */
const PARTICLES = ["에서", "으로", "을", "를", "이", "가", "은", "는", "로", "의", "도", "만"];

/** A match found only after taking off a particle ranks a little below the plain word. */
const PARTICLE_PENALTY = 5;

/** The word without a trailing particle, or null when none comes off. */
function withoutParticle(word: string): string | null {
  for (const particle of PARTICLES) {
    if (!word.endsWith(particle)) continue;
    const stem = word.slice(0, -particle.length);
    // A one-syllable stem would match inside too many words; "아이" is not "아" + "이".
    return /^[가-힣]{2,}$/.test(stem) ? stem : null;
  }
  return null;
}

/**
 * One Hangul syllable such as "내", "때" or "이" is inside hundreds of names and aliases
 * ("내보내기"), so it counts only as a whole name or alias.
 */
const SINGLE_HANGUL = /^[가-힣]$/;

const SCORE = {
  /** A slug copied from a link or an earlier result names exactly one pattern. */
  exactSlug: 120,
  exactName: 100,
  namePrefix: 80,
  exactAlias: 70,
  nameContains: 60,
  aliasContains: 50,
  /** A word with a Korean particle or ending, e.g. "예약을" for 예약. */
  termInWord: 45,
  /** Product areas, as in the site search: core patterns of an area rank above supporting ones. */
  exactPrimaryDomain: 45,
  primaryDomainContains: 40,
  exactDomain: 35,
  domainContains: 30,
  summary: 25,
  whenToUse: 20,
  description: 15,
  meta: 10,
} as const;

/** A score at or above this means the word matched a name, an alias or a product area. */
const ANCHOR_SCORE = SCORE.domainContains;

/** A name or alias this short would match inside too many unrelated words. */
const MIN_TERM_IN_WORD_LENGTH = 2;

/** Short Latin words such as "AI", "OTT" or "UI", matched only as whole words. */
const SHORT_ASCII = /^[a-z0-9]{1,3}$/;

/** Folded text for matching, and the lowercased original for word boundaries. */
interface SearchField {
  readonly normalized: string;
  readonly raw: string;
}

function toField(value: string): SearchField {
  return { normalized: normalize(value), raw: value.normalize("NFC").toLowerCase() };
}

function hasAsciiWord(raw: string, word: string): boolean {
  let index = raw.indexOf(word);
  while (index !== -1) {
    const before = raw.charCodeAt(index - 1);
    const after = raw.charCodeAt(index + word.length);
    const isAlphaNum = (code: number) => (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
    if (!isAlphaNum(before) && !isAlphaNum(after)) return true;
    index = raw.indexOf(word, index + 1);
  }
  return false;
}

/** Like the site search, "ott" does not match inside "bottom" and "ai" not inside "trail". */
function fieldContains(field: SearchField, word: string): boolean {
  return SHORT_ASCII.test(word) ? hasAsciiWord(field.raw, word) : field.normalized.includes(word);
}

/**
 * A search word with a particle or ending around a term, e.g. "예약을" around 예약. A short Latin
 * term must stand as a whole word inside it: "otp를" finds OTP, but "bottom" does not find OTT.
 */
function wordContainsTerm(word: string, field: SearchField): boolean {
  const term = field.normalized;
  if (term.length < MIN_TERM_IN_WORD_LENGTH) return false;
  return SHORT_ASCII.test(term) ? hasAsciiWord(word, term) : word.includes(term);
}

interface SearchFields {
  readonly slug: string;
  readonly names: readonly SearchField[];
  readonly aliases: readonly SearchField[];
  readonly primaryDomains: readonly SearchField[];
  readonly domains: readonly SearchField[];
  readonly summary: SearchField;
  readonly whenToUse: SearchField;
  readonly description: SearchField;
  readonly meta: readonly SearchField[];
}

const fieldsCache = new WeakMap<CatalogPattern, SearchFields>();

function searchFields(pattern: CatalogPattern, catalog: McpCatalog): SearchFields {
  const cached = fieldsCache.get(pattern);
  if (cached) return cached;
  const topic = catalog.topics.find((candidate) => candidate.id === pattern.topic);
  const both = (text: Bilingual) => toField(`${text.ko} ${text.en}`);
  const fields: SearchFields = {
    slug: normalize(pattern.slug),
    names: [pattern.name.ko, pattern.name.en].map(toField),
    aliases: pattern.aliases.map(toField),
    primaryDomains: pattern.domains.primary.map(toField),
    domains: pattern.domains.secondary.map(toField),
    summary: both(pattern.summary),
    whenToUse: toField([...pattern.guide.ko.whenToUse, ...pattern.guide.en.whenToUse].join(" ")),
    description: both(pattern.description),
    meta: [...pattern.tags, ...(topic ? [topic.name.ko, topic.name.en] : [])].map(toField),
  };
  fieldsCache.set(pattern, fields);
  return fields;
}

/**
 * A whole slug, name or alias, the only match a single syllable or a joined pair of words gets.
 */
function scoreExact(fields: SearchFields, word: string): number {
  if (fields.slug === word) return SCORE.exactSlug;
  if (fields.names.some((field) => field.normalized === word)) return SCORE.exactName;
  if (fields.aliases.some((field) => field.normalized === word)) return SCORE.exactAlias;
  return 0;
}

/**
 * How well one search word matches a pattern. `aroundTerms` lets a name, alias or product area
 * count when it sits inside the word with a particle around it; the joined phrase of a query
 * turns it off, or every word of a sentence would count twice.
 */
function scoreWord(fields: SearchFields, word: string, aroundTerms = true): number {
  if (SINGLE_HANGUL.test(word)) return scoreExact(fields, word);
  const exact = (list: readonly SearchField[]) => list.some((field) => field.normalized === word);
  const contains = (list: readonly SearchField[]) =>
    list.some((field) => fieldContains(field, word));
  const around = (list: readonly SearchField[]) =>
    aroundTerms && list.some((field) => wordContainsTerm(word, field));
  if (fields.slug === word) return SCORE.exactSlug;
  if (exact(fields.names)) return SCORE.exactName;
  if (
    fields.names.some(
      (name) =>
        name.normalized.startsWith(word) && (!SHORT_ASCII.test(word) || fieldContains(name, word)),
    )
  )
    return SCORE.namePrefix;
  if (exact(fields.aliases)) return SCORE.exactAlias;
  if (contains(fields.names)) return SCORE.nameContains;
  if (contains(fields.aliases)) return SCORE.aliasContains;
  if (around(fields.names) || around(fields.aliases)) return SCORE.termInWord;
  if (exact(fields.primaryDomains)) return SCORE.exactPrimaryDomain;
  if (contains(fields.primaryDomains) || around(fields.primaryDomains))
    return SCORE.primaryDomainContains;
  if (exact(fields.domains)) return SCORE.exactDomain;
  if (contains(fields.domains) || around(fields.domains)) return SCORE.domainContains;
  if (fieldContains(fields.summary, word)) return SCORE.summary;
  if (fieldContains(fields.whenToUse, word)) return SCORE.whenToUse;
  if (fieldContains(fields.description, word)) return SCORE.description;
  if (contains(fields.meta)) return SCORE.meta;
  return 0;
}

/**
 * The better of the word as typed and the word without its particle. The stem counts in full
 * only as a whole name or alias ("버튼이" is the button); inside a longer name it is held to what
 * the word with its particle got before stems existed, so "시간을" does not rank 시간 슬롯 above
 * 예약 변경 just because the name starts with 시간.
 */
function scoreQueryWord(fields: SearchFields, word: string): number {
  const plain = scoreWord(fields, word);
  const stem = withoutParticle(word);
  if (!stem) return plain;
  const exact = scoreExact(fields, stem);
  const partial = Math.min(scoreWord(fields, stem), SCORE.termInWord);
  return Math.max(plain, Math.max(exact, partial) - PARTICLE_PENALTY);
}

/** Two neighbouring words joined, e.g. "첫화면", counted only as a whole name or alias. */
function scorePair(fields: SearchFields, pair: string): number {
  const stem = withoutParticle(pair);
  const plain = scoreExact(fields, pair);
  return stem ? Math.max(plain, scoreExact(fields, stem) - PARTICLE_PENALTY) : plain;
}

type KindFilter = "component" | "concept" | "all";

export interface PatternRanking {
  readonly patterns: CatalogPattern[];
  /**
   * True when no word of two or more letters, and no pair of words, matched a name, an alias or
   * a product area in the searched patterns: the results come from summaries and descriptions
   * alone, as for "내 홈페이지 개선해줘".
   */
  readonly weak: boolean;
}

/**
 * Ranks patterns by how many query words they match and how strongly. Unlike the site search,
 * a pattern does not need to match every word, so a whole page description can be the query.
 */
export function rankPatterns(
  catalog: McpCatalog,
  query: string,
  kind: KindFilter = "component",
): PatternRanking {
  const { words, pairs } = queryTerms(query);
  if (words.length === 0 && pairs.length === 0) return { patterns: [], weak: true };
  const phrase = words.length > 1 ? words.join("") : null;
  // With two words and no stop word the pair is the phrase, which already scores it.
  const joined = pairs.filter((pair) => pair !== phrase);
  let anchored = false;
  const scored = catalog.patterns
    .filter((pattern) => kind === "all" || pattern.kind === kind)
    .map((pattern) => {
      const fields = searchFields(pattern, catalog);
      let score = 0;
      for (const word of words) {
        const wordScore = scoreQueryWord(fields, word);
        if (wordScore >= ANCHOR_SCORE && word.length >= 2) anchored = true;
        score += wordScore;
      }
      for (const pair of joined) {
        const pairScore = scorePair(fields, pair);
        if (pairScore > 0) anchored = true;
        score += pairScore;
      }
      if (phrase) {
        const phraseScore = scoreWord(fields, phrase, false);
        if (phraseScore >= ANCHOR_SCORE) anchored = true;
        score += phraseScore;
      }
      return { pattern, score };
    })
    .filter(({ score }) => score > 0)
    .toSorted((left, right) => right.score - left.score);
  return { patterns: scored.map(({ pattern }) => pattern), weak: !anchored };
}

/** The query words and joined pairs that matched a pattern, as the reason it was found. */
function matchedTerms(catalog: McpCatalog, pattern: CatalogPattern, query: string): string[] {
  const { words, pairs } = queryTerms(query);
  const fields = searchFields(pattern, catalog);
  return [
    ...words.filter((word) => scoreQueryWord(fields, word) > 0),
    ...pairs.filter((pair) => scorePair(fields, pair) > 0),
  ];
}

function findPattern(catalog: McpCatalog, slug: string): CatalogPattern | undefined {
  return catalog.patterns.find((pattern) => pattern.slug === slug);
}

function unknownSlug(context: ToolContext, slug: string): ToolResult {
  const suggestions = rankPatterns(context.catalog, slug.replace(/-/g, " "), "all")
    .patterns.slice(0, 3)
    .map((pattern) => pattern.slug);
  return {
    isError: true,
    text:
      `No pattern has the slug "${slug}".` +
      (suggestions.length ? ` Closest: ${suggestions.join(", ")}.` : " Try search_patterns."),
  };
}

function topicName(context: ToolContext, id: string, language: CatalogLanguage): string {
  return context.catalog.topics.find((topic) => topic.id === id)?.name[language] ?? id;
}

function patternCard(context: ToolContext, pattern: CatalogPattern, language: CatalogLanguage) {
  return {
    slug: pattern.slug,
    name: pattern.name[language],
    kind: pattern.kind,
    topic: topicName(context, pattern.topic, language),
    summary: pattern.summary[language],
    url: siteUrl(context, language, pattern.path),
  };
}

/** The plan_page prompt as a tool, for clients that do not support MCP prompts. */
const planPage: ToolDefinition = {
  name: "plan_page",
  title: "Plan a page with UI patterns",
  description:
    "Call this first when asked to design or plan a page or screen. Returns the steps to choose " +
    "a page skeleton and a UI pattern for each region with these tools, and the format of the " +
    "answer. Follow them. Same text as the plan_page prompt.",
  inputSchema: {
    type: "object",
    properties: {
      page: {
        type: "string",
        description:
          "The page as the user described it: what it is for, who uses it, what it shows and " +
          'lets people do, e.g. "미용실 예약 변경 화면, 주말은 요금이 다름".',
      },
    },
    required: ["page"],
    additionalProperties: false,
  },
  run(args) {
    const page = requireString(args, "page");
    if (page.length > MAX_PAGE_LENGTH)
      throw new ToolInputError(`"page" must be at most ${MAX_PAGE_LENGTH} characters.`);
    return { text: planPageText(page) };
  },
};

function readBoundedString(args: ToolArguments, key: string, max: number): string | undefined {
  const value = readString(args, key);
  if (value !== undefined && value.length > max)
    throw new ToolInputError(`"${key}" must be at most ${max} characters.`);
  return value || undefined;
}

function readFocus(args: ToolArguments): AuditFocus[] | undefined {
  const value = args["focus"];
  if (value === undefined) return undefined;
  const isFocus = (item: unknown): item is AuditFocus => AUDIT_FOCUS_IDS.some((id) => id === item);
  if (!Array.isArray(value) || value.length === 0 || !value.every(isFocus))
    throw new ToolInputError(`"focus" must be a non-empty array of ${AUDIT_FOCUS_IDS.join(", ")}.`);
  // In the audit's own order, once each.
  return AUDIT_FOCUS_IDS.filter((id) => value.includes(id));
}

/** The audit_page prompt as a tool, for clients that do not support MCP prompts. */
const auditPage: ToolDefinition = {
  name: "audit_page",
  title: "Audit an existing page with UI patterns",
  description:
    "Call this first when asked to review or improve a page or screen that already exists " +
    "(for a new page, use plan_page). Returns the steps to find what works and what gets in " +
    "the way, back each fix with catalog patterns, tell observation from inference, and the " +
    "format of the answer. Follow them. Same text as the audit_page prompt.",
  inputSchema: {
    type: "object",
    properties: {
      page: {
        type: "string",
        description:
          'The page to audit: a URL, or what the user said about it, e.g. "https://example.com ' +
          '홈페이지, 모바일 문의 화면".',
      },
      goal: {
        type: "string",
        description: 'What the page should let people do, e.g. "모바일에서 문의를 쉽게 남기기".',
      },
      focus: {
        type: "array",
        items: { type: "string", enum: AUDIT_FOCUS_IDS },
        minItems: 1,
        uniqueItems: true,
        description:
          "Only these areas: core-task, hierarchy, accessibility, responsive, states " +
          "(loading, error and empty). Omit for all five.",
      },
      preserve: {
        type: "string",
        description: 'What must not change, e.g. "브랜드 색상" or "the logo and the hero copy".',
      },
      language: {
        type: "string",
        enum: ["ko", "en"],
        description: "Language to search the catalog and answer in. Defaults to the user's.",
      },
    },
    required: ["page"],
    additionalProperties: false,
  },
  run(args) {
    const page = requireString(args, "page");
    if (page.length > MAX_PAGE_LENGTH)
      throw new ToolInputError(`"page" must be at most ${MAX_PAGE_LENGTH} characters.`);
    const goal = readBoundedString(args, "goal", MAX_QUERY_LENGTH);
    const preserve = readBoundedString(args, "preserve", MAX_QUERY_LENGTH);
    const focus = readFocus(args);
    const language = args["language"] === undefined ? undefined : readLanguage(args);
    return { text: auditPageText({ page, goal, focus, preserve, language }) };
  },
};

/** Added when no query word named a pattern, an alias or a product area. */
const WEAK_HINT =
  "No word matched a pattern name, an alias or a product area, so these results are loose. " +
  'Name the region or the task in a few words instead, e.g. "문의 폼 하단 버튼 가림" or ' +
  '"checkout payment step", or call list_topics to browse.';

const searchPatterns: ToolDefinition = {
  name: "search_patterns",
  title: "Search UI patterns",
  description:
    "Finds UI patterns for a screen, a region of a screen or a user task (for a symptom or a " +
    "problem users have, use recommend_patterns). Accepts keywords or a " +
    "whole page description in Korean or English, including everyday words and product areas " +
    '(e.g. "드랍존", "어드민", "e-commerce"), and returns candidates with one-line summaries. ' +
    "Call get_pattern on the likely ones before choosing.",
  inputSchema: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description:
          'What the screen or region does, e.g. "예약 시간 변경" or "upload many files".',
      },
      kind: {
        type: "string",
        enum: ["component", "concept", "all"],
        description:
          "component: UI patterns with copy-ready code (default). concept: UX laws, psychology, " +
          "dark patterns and visual styles. all: both.",
      },
      limit: { type: "integer", minimum: 1, maximum: MAX_SEARCH_LIMIT },
      language: LANGUAGE_SCHEMA,
    },
    required: ["query"],
    additionalProperties: false,
  },
  run(args, context) {
    const query = requireString(args, "query");
    if (query.length > MAX_QUERY_LENGTH)
      throw new ToolInputError(`"query" must be at most ${MAX_QUERY_LENGTH} characters.`);
    const kind = readString(args, "kind") ?? "component";
    if (kind !== "component" && kind !== "concept" && kind !== "all")
      throw new ToolInputError('"kind" must be component, concept or all.');
    const language = readLanguage(args);
    const ranking = rankPatterns(context.catalog, query, kind);
    const results = ranking.patterns.slice(0, readLimit(args));
    if (results.length === 0)
      return json({
        query,
        results: [],
        hint:
          "Nothing matched. Name the region or the task in a few words, try the other " +
          "language, or call list_topics to browse.",
      });
    return json({
      query,
      results: results.map((pattern) => patternCard(context, pattern, language)),
      ...(ranking.weak ? { hint: WEAK_HINT } : {}),
    });
  },
};

const getPattern: ToolDefinition = {
  name: "get_pattern",
  title: "Get a UI pattern's guidance",
  description:
    "Returns when to use and when not to use a pattern, its alternatives with the reason to " +
    "pick each, accessibility requirements, look-alike comparisons and its source file names.",
  inputSchema: {
    type: "object",
    properties: {
      slug: { type: "string", description: 'Pattern slug from search results, e.g. "reschedule".' },
      language: LANGUAGE_SCHEMA,
    },
    required: ["slug"],
    additionalProperties: false,
  },
  run(args, context) {
    const slug = requireString(args, "slug");
    const language = readLanguage(args);
    const pattern = findPattern(context.catalog, slug);
    if (!pattern) return unknownSlug(context, slug);
    const guide = pattern.guide[language];
    return json({
      ...patternCard(context, pattern, language),
      description: pattern.description[language],
      ...(guide.origin ? { origin: guide.origin } : {}),
      whenToUse: guide.whenToUse,
      whenNotToUse: guide.whenNotToUse,
      alternatives: guide.alternatives.map((alternative) => {
        const target = alternative.slug
          ? findPattern(context.catalog, alternative.slug)
          : undefined;
        return {
          name: alternative.name,
          reason: alternative.reason,
          ...(target
            ? { slug: target.slug, url: siteUrl(context, language, target.path) }
            : { inCatalog: false }),
        };
      }),
      accessibility: guide.accessibility,
      comparisons: context.catalog.comparisons
        .filter((comparison) => comparison.patterns.includes(pattern.slug))
        .map((comparison) => ({
          slug: comparison.slug,
          title: comparison.title[language],
          description: comparison.description[language],
          url: siteUrl(context, language, comparison.path),
        })),
      guides: context.catalog.guides
        .filter((guide) => guide.related.includes(pattern.slug))
        .map((guide) => ({
          slug: guide.slug,
          title: guide.title[language],
          url: siteUrl(context, language, guide.path),
        })),
      sourceFiles: pattern.sourceFiles,
    });
  },
};

const SECTIONS = ["components", "situations", "ux-psychology", "styles"] as const;

const MAX_REVIEW_PATTERNS = 5;

/** `slugs`, or a single `slug`, as a list of one to five distinct slugs. */
function readSlugs(args: ToolArguments): string[] {
  const single = args["slug"];
  const list = args["slugs"];
  if (single !== undefined && list !== undefined)
    throw new ToolInputError('Pass "slugs" or "slug", not both.');
  if (single !== undefined) return [requireString(args, "slug")];
  if (
    !Array.isArray(list) ||
    list.length === 0 ||
    list.length > MAX_REVIEW_PATTERNS ||
    !list.every((item) => typeof item === "string" && item.trim())
  )
    throw new ToolInputError(
      `"slugs" must be an array of 1 to ${MAX_REVIEW_PATTERNS} pattern slugs, e.g. ` +
        '["sticky-action-bar", "text-field"].',
    );
  return [...new Set(list.map((item: string) => item.trim()))];
}

interface ReviewCheck {
  readonly id: string;
  readonly patterns: readonly string[];
  readonly from: "whenToUse" | "whenNotToUse" | "accessibility" | "together";
  readonly check: string;
}

/**
 * Checks for one pattern from its guide. Its whenToUse items are alternative uses (a dialog for
 * a delete confirmation or for a short rename), so they make one check that passes when any of
 * them holds. A case to avoid that does not occur on this screen passes.
 */
function patternChecks(pattern: CatalogPattern, language: CatalogLanguage): ReviewCheck[] {
  const guide = pattern.guide[language];
  const name = pattern.name[language];
  const items = (
    from: "whenNotToUse" | "accessibility",
    list: readonly string[],
    phrase: (item: string) => string,
  ) =>
    list.map((item, index) => ({
      id: `${pattern.slug}/${from}-${index + 1}`,
      patterns: [pattern.slug],
      from,
      check: phrase(item),
    }));
  const fit: ReviewCheck[] = guide.whenToUse.length
    ? [
        {
          id: `${pattern.slug}/fit`,
          patterns: [pattern.slug],
          from: "whenToUse",
          check:
            `${name} fits this screen if at least one of these uses applies; name the one that ` +
            `does: ${guide.whenToUse.map((item) => `"${item}"`).join("; ")}. ` +
            "It fails only when none applies.",
        },
      ]
    : [];
  return [
    ...fit,
    ...items(
      "whenNotToUse",
      guide.whenNotToUse,
      (item) =>
        `${name} should not be used, or must handle it as noted, in this case: "${item}". ` +
        "If it does not occur on this screen, this check passes; if it does, check what the " +
        "implementation does then.",
    ),
    ...items("accessibility", guide.accessibility, (item) => `${name}: ${item}`),
  ];
}

/**
 * Checks for patterns that share a screen. Each pattern's cases to avoid are read against the
 * others (a text field brings up the keyboard a bottom bar must not cover), plus overlap and
 * order across all of them.
 */
function togetherChecks(patterns: readonly CatalogPattern[], language: CatalogLanguage) {
  if (patterns.length < 2) return [];
  const slugs = patterns.map((pattern) => pattern.slug);
  const names = patterns.map((pattern) => pattern.name[language]).join(", ");
  const crossed = patterns.flatMap((pattern) => {
    const others = patterns.filter((other) => other !== pattern);
    const otherNames = others.map((other) => other.name[language]).join(", ");
    return pattern.guide[language].whenNotToUse.map((item, index) => ({
      id: `together/${pattern.slug}-${index + 1}`,
      patterns: [pattern.slug, ...others.map((other) => other.slug)],
      from: "together" as const,
      check:
        `Does ${otherNames} bring about this case for ${pattern.name[language]}: "${item}"? ` +
        "If not, this check passes; if so, reproduce it on the same screen and confirm it is " +
        "handled.",
    }));
  });
  return [
    {
      id: "together/overlap",
      patterns: slugs,
      from: "together" as const,
      check:
        `With ${names} on the same screen at a phone width, nothing fixed or floating covers ` +
        "content people still need to see or use, or the field that has focus: with the " +
        "on-screen keyboard open in each field, at the end of the page, and while a message is " +
        "showing. A modal, sheet or drawer meant to take over the screen may cover what is " +
        "behind it; then check instead that the covered content is inert and focus stays " +
        "inside until it closes.",
    },
    {
      id: "together/order",
      patterns: slugs,
      from: "together" as const,
      check:
        `The keyboard focus order and the reading order through ${names} follow the order ` +
        "people see them in, and moving between them never loses focus.",
    },
    ...crossed,
  ];
}

const reviewImplementation: ToolDefinition = {
  name: "review_implementation",
  title: "Review how UI patterns were implemented",
  description:
    "Call this after building or changing a screen with catalog patterns. Takes the applied " +
    "pattern slugs (1 to 5) and returns checks from each pattern's guide (where it fits, the " +
    "cases to avoid, accessibility), checks for the patterns together on one screen, and the " +
    "steps to verify each as pass, fail or not confirmed under the same conditions before and " +
    "after the change.",
  inputSchema: {
    type: "object",
    properties: {
      slugs: {
        type: "array",
        items: { type: "string" },
        minItems: 1,
        maxItems: MAX_REVIEW_PATTERNS,
        description: 'Slugs of the applied patterns, e.g. ["sticky-action-bar", "text-field"].',
      },
      slug: { type: "string", description: "A single applied pattern, instead of slugs." },
      context: {
        type: "string",
        description:
          'The screen and what changed, e.g. "모바일 문의 폼에 하단 고정 버튼 추가". Quoted back.',
      },
      language: LANGUAGE_SCHEMA,
    },
    additionalProperties: false,
  },
  run(args, context) {
    const slugs = readSlugs(args);
    const screen = readBoundedString(args, "context", MAX_QUERY_LENGTH);
    const language = readLanguage(args);
    const patterns: CatalogPattern[] = [];
    for (const slug of slugs) {
      const pattern = findPattern(context.catalog, slug);
      if (!pattern) return unknownSlug(context, slug);
      patterns.push(pattern);
    }
    return json({
      ...(screen ? { context: screen } : {}),
      patterns: patterns.map((pattern) => ({
        ...patternCard(context, pattern, language),
        ...(pattern.sourceFiles.length
          ? {}
          : {
              scope:
                "No copy-ready source: check the screen against this entry's guidance only, " +
                "not against example code.",
            }),
      })),
      steps: REVIEW_STEPS,
      checks: [
        ...patterns.flatMap((pattern) => patternChecks(pattern, language)),
        ...togetherChecks(patterns, language),
      ],
    });
  },
};

const DEFAULT_RECOMMEND_LIMIT = 5;
const MAX_RECOMMEND_LIMIT = 8;
const MAX_RECOMMEND_GUIDES = 3;
const MAX_RECOMMEND_COMPARISONS = 4;
const MAX_RECOMMEND_QUESTIONS = 5;

/**
 * How the client decides, returned with every recommendation: the server gathers the evidence
 * and never matches the user's words against whenNotToUse itself.
 */
const RECOMMEND_RULES = [
  "Read the problem, context and constraints against each candidate's whenToUse and whenNotToUse yourself; the order of candidates is search relevance, not fit.",
  "If the context or a constraint matches an item in a candidate's whenNotToUse, drop the candidate and look at its alternatives instead. Name the item that ruled it out.",
  "When a user flow guide below covers the situation, follow the first of its rules whose conditions all hold before choosing between candidates.",
  "When two candidates have a comparison below, answer its deciding question for this screen.",
  "A candidate whose kind is concept explains why something works; it is not a component to copy. Pair it with a component that applies it.",
  "If what decides between candidates is missing, ask the questions below before recommending. If no candidate fits, say so rather than stretching one.",
];

function readLimitWithin(args: ToolArguments, fallback: number, max: number): number {
  const value = args["limit"];
  if (value === undefined) return fallback;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1)
    throw new ToolInputError('"limit" must be a positive integer.');
  return Math.min(value, max);
}

/** Share of guides a word may appear in and still point to one of them. */
const MAX_GUIDE_WORD_SHARE = 1 / 3;

/** Candidates whose links to a guide count toward it; lower ones are often loose matches. */
const GUIDE_LINK_CANDIDATES = 3;

/**
 * Guides with two signs of being about this problem: words shared with its title, situation,
 * steps, conditions or methods, or links to one of the best candidates. One shared word alone is often a verb or a function
 * word ("보여", "when"). A shared word counts double in the order.
 */
function guidesFor(
  catalog: McpCatalog,
  candidates: readonly CatalogPattern[],
  problem: string,
): CatalogFlowGuide[] {
  const slugs = new Set(candidates.slice(0, GUIDE_LINK_CANDIDATES).map((pattern) => pattern.slug));
  const words = tokenize(problem).flatMap((word) => {
    const stem = withoutParticle(word);
    return word.length >= 2 ? [stem ?? word] : [];
  });
  const texts = catalog.guides.map((guide) =>
    normalize(
      [
        ...[guide.title, guide.entry].flatMap((value) => [value.ko, value.en]),
        ...guide.steps.ko,
        ...guide.steps.en,
        ...guide.conditions.flatMap((condition) => [condition.label.ko, condition.label.en]),
        ...guide.methods.flatMap((method) => [method.name.ko, method.name.en]),
      ].join(" "),
    ),
  );
  // A word in many guides ("button", "검색") tells none of them apart.
  const telling = words.filter(
    (word) =>
      texts.filter((text) => text.includes(word)).length <=
      catalog.guides.length * MAX_GUIDE_WORD_SHARE,
  );
  const scored = catalog.guides.map((guide, index) => {
    const linked = guide.related.filter((slug) => slugs.has(slug)).length;
    const named = telling.filter((word) => texts[index]?.includes(word)).length;
    return { guide, signs: linked + named, score: linked + named * 2 };
  });
  return scored
    .filter(({ signs }) => signs >= 2)
    .toSorted((left, right) => right.score - left.score)
    .slice(0, MAX_RECOMMEND_GUIDES)
    .map(({ guide }) => guide);
}

/** Comparisons between two candidates first, then ones that involve the best candidate. */
function comparisonsFor(catalog: McpCatalog, candidates: readonly CatalogPattern[]) {
  const slugs = candidates.map((pattern) => pattern.slug);
  const both = catalog.comparisons.filter(
    (comparison) => comparison.patterns.filter((slug) => slugs.includes(slug)).length >= 2,
  );
  const first = catalog.comparisons.filter(
    (comparison) => !both.includes(comparison) && comparison.patterns.includes(slugs[0] ?? ""),
  );
  return [...both, ...first].slice(0, MAX_RECOMMEND_COMPARISONS);
}

const recommendPatterns: ToolDefinition = {
  name: "recommend_patterns",
  title: "Recommend UI patterns for a problem",
  description:
    "Use when the user describes a symptom or problem rather than a pattern or a region (e.g. " +
    '"선택지가 너무 많아서 어디부터 봐야 할지 모르겠어", "the sticky button covers the input"). ' +
    "Searches components and UX concepts together and returns each candidate with when to use " +
    "it, when not to, its alternatives and links, the user flow guide rules and comparisons that " +
    "decide between them, questions to ask when the problem leaves the choice open, and the " +
    "rules for choosing. The server does not judge fit; apply the rules. To browse patterns " +
    "for a region or a task, use search_patterns instead.",
  inputSchema: {
    type: "object",
    properties: {
      problem: {
        type: "string",
        description: "What goes wrong for users, in their words or yours.",
      },
      context: {
        type: "string",
        description:
          'The screen and its situation, e.g. "모바일 문의 폼, 입력창 아래에 하단 고정 버튼".',
      },
      constraints: {
        type: "string",
        description: 'What must hold, e.g. "브랜드 색상 유지" or "no new dependencies".',
      },
      limit: { type: "integer", minimum: 1, maximum: MAX_RECOMMEND_LIMIT },
      language: LANGUAGE_SCHEMA,
    },
    required: ["problem"],
    additionalProperties: false,
  },
  run(args, context) {
    const problem = requireString(args, "problem");
    if (problem.length > MAX_QUERY_LENGTH)
      throw new ToolInputError(`"problem" must be at most ${MAX_QUERY_LENGTH} characters.`);
    const screen = readBoundedString(args, "context", MAX_PAGE_LENGTH);
    const constraints = readBoundedString(args, "constraints", MAX_QUERY_LENGTH);
    const language = readLanguage(args);
    const limit = readLimitWithin(args, DEFAULT_RECOMMEND_LIMIT, MAX_RECOMMEND_LIMIT);
    const ranking = rankPatterns(context.catalog, problem, "all");
    const candidates = ranking.patterns.slice(0, limit);
    const echo = {
      problem,
      ...(screen ? { context: screen } : {}),
      ...(constraints ? { constraints } : {}),
    };
    if (candidates.length === 0)
      return json({
        ...echo,
        candidates: [],
        note:
          "No catalog pattern matched this problem. Say so instead of stretching one, or ask " +
          "which region or task it is about and search again with those words.",
        rules: RECOMMEND_RULES,
      });

    const guides = guidesFor(context.catalog, candidates, problem);
    const comparisons = comparisonsFor(context.catalog, candidates);
    const questions = [
      ...comparisons.map((comparison) => comparison.breakdown[language].summary.question),
      ...guides.flatMap((guide) =>
        guide.conditions.map((condition) => {
          const options = condition.values
            ? condition.values.map((value) => value.label[language])
            : [language === "ko" ? "예" : "yes", NO[language]];
          return `${condition.label[language]}? (${options.join(" / ")})`;
        }),
      ),
    ];
    return json({
      ...echo,
      candidates: candidates.map((pattern) => {
        const guide = pattern.guide[language];
        return {
          ...patternCard(context, pattern, language),
          copyReady: pattern.sourceFiles.length > 0,
          matched: matchedTerms(context.catalog, pattern, problem),
          whenToUse: guide.whenToUse,
          whenNotToUse: guide.whenNotToUse,
          alternatives: guide.alternatives.map((alternative) => {
            const target = alternative.slug
              ? findPattern(context.catalog, alternative.slug)
              : undefined;
            return {
              name: alternative.name,
              reason: alternative.reason,
              ...(target
                ? { slug: target.slug, url: siteUrl(context, language, target.path) }
                : { inCatalog: false }),
            };
          }),
        };
      }),
      guides: guides.map((guide) => ({
        slug: guide.slug,
        title: guide.title[language],
        situation: guide.entry[language],
        rules: describeRules(guide, guide.rules, language),
        patterns: guide.related,
        url: siteUrl(context, language, guide.path),
      })),
      comparisons: comparisons.map((comparison) => ({
        slug: comparison.slug,
        title: comparison.title[language],
        patterns: comparison.patterns,
        decide: comparison.breakdown[language].summary,
        url: siteUrl(context, language, comparison.path),
      })),
      questions: [...new Set(questions)].slice(0, MAX_RECOMMEND_QUESTIONS),
      rules: RECOMMEND_RULES,
      ...(ranking.weak ? { hint: WEAK_HINT } : {}),
    });
  },
};

const listTopics: ToolDefinition = {
  name: "list_topics",
  title: "List pattern topics",
  description:
    "Lists catalog topics. Without a filter it returns every topic's id, section, name, " +
    'description and pattern count only; pass "section" or "topic" to get the patterns of ' +
    "those topics. Situation topics (checkout, booking, onboarding, auth, settings, empty and " +
    "error states…) group the patterns a whole screen of that kind tends to need, and the " +
    '"layout" topic holds page skeletons (sidebar layout, split view, dashboard layout, sticky ' +
    "header, bottom fixed button…), which helps lay out a page.",
  inputSchema: {
    type: "object",
    properties: {
      section: {
        type: "string",
        enum: SECTIONS,
        description:
          "Only topics of this catalog section, with their patterns. Omit both filters for the " +
          "topic list without patterns.",
      },
      topic: {
        type: "string",
        description: 'Only the topic with this id, e.g. "layout" for page skeletons.',
      },
      language: LANGUAGE_SCHEMA,
    },
    additionalProperties: false,
  },
  run(args, context) {
    const section = readString(args, "section");
    if (section !== undefined && !SECTIONS.some((candidate) => candidate === section))
      throw new ToolInputError(`"section" must be one of ${SECTIONS.join(", ")}.`);
    const topicId = readString(args, "topic");
    if (topicId !== undefined && !context.catalog.topics.some((topic) => topic.id === topicId))
      throw new ToolInputError(
        `No topic "${topicId}". Topic ids: ${context.catalog.topics.map((topic) => topic.id).join(", ")}.`,
      );
    const language = readLanguage(args);
    const filtered = section !== undefined || topicId !== undefined;
    return json(
      context.catalog.topics
        .filter((topic) => section === undefined || topic.section === section)
        .filter((topic) => topicId === undefined || topic.id === topicId)
        .map((topic) => {
          const patterns = topic.patterns.flatMap((slug) => {
            const pattern = findPattern(context.catalog, slug);
            return pattern ? [{ slug, name: pattern.name[language] }] : [];
          });
          const summary = {
            id: topic.id,
            section: topic.section,
            name: topic.name[language],
            description: topic.description[language],
          };
          // The unfiltered list is for picking a topic; its patterns would cost ~50K characters.
          return filtered
            ? { ...summary, patterns }
            : { ...summary, patternCount: patterns.length };
        }),
    );
  },
};

const listComparisons: ToolDefinition = {
  name: "list_comparisons",
  title: "List look-alike pattern comparisons",
  description:
    "Lists pairs of patterns that are easy to confuse (switch vs checkbox, modal vs bottom " +
    "sheet, toast vs snackbar…) with what tells them apart. Use it when two candidates seem " +
    "interchangeable, then read the pair with get_comparison.",
  inputSchema: {
    type: "object",
    properties: {
      query: { type: "string", description: "Only comparisons whose title, group or slugs match." },
      language: LANGUAGE_SCHEMA,
    },
    additionalProperties: false,
  },
  run(args, context) {
    const words = tokenize(readString(args, "query") ?? "");
    const language = readLanguage(args);
    return json(
      context.catalog.comparisons
        .filter((comparison) => {
          if (words.length === 0) return true;
          const haystack = normalize(
            [
              comparison.title.ko,
              comparison.title.en,
              comparison.group.ko,
              comparison.group.en,
              ...comparison.patterns,
            ].join(" "),
          );
          return words.some((word) => haystack.includes(word));
        })
        .map((comparison) => ({
          slug: comparison.slug,
          group: comparison.group[language],
          title: comparison.title[language],
          description: comparison.description[language],
          patterns: comparison.patterns,
          url: siteUrl(context, language, comparison.path),
        })),
    );
  },
};

const getComparison: ToolDefinition = {
  name: "get_comparison",
  title: "Get a look-alike comparison",
  description:
    "Returns what two look-alike patterns share, a table of how they differ, and the one " +
    "question that decides between them with the answer that leads to each. In each row and in " +
    '"decide", "first" and "second" follow the order of "sides".',
  inputSchema: {
    type: "object",
    properties: {
      slug: {
        type: "string",
        description:
          'Comparison slug from list_comparisons or get_pattern, e.g. "switch-checkbox".',
      },
      language: LANGUAGE_SCHEMA,
    },
    required: ["slug"],
    additionalProperties: false,
  },
  run(args, context) {
    const slug = requireString(args, "slug");
    const language = readLanguage(args);
    const comparison = context.catalog.comparisons.find((candidate) => candidate.slug === slug);
    if (!comparison)
      return {
        isError: true,
        text: `No comparison has the slug "${slug}". Call list_comparisons to see the slugs.`,
      };
    const breakdown = comparison.breakdown[language];
    return json({
      slug: comparison.slug,
      group: comparison.group[language],
      title: comparison.title[language],
      description: comparison.description[language],
      url: siteUrl(context, language, comparison.path),
      sides: comparison.sides.map((side) => {
        const pattern = side.slug ? findPattern(context.catalog, side.slug) : undefined;
        return {
          name: side.name[language],
          ...(pattern
            ? { slug: pattern.slug, url: siteUrl(context, language, pattern.path) }
            : { inCatalog: false }),
        };
      }),
      shared: breakdown.shared,
      differences: breakdown.differences.map(({ label, first, second }) => ({
        aspect: label,
        first,
        second,
      })),
      decide: breakdown.summary,
    });
  },
};

const listGuides: ToolDefinition = {
  name: "list_guides",
  title: "List user flow guides",
  description:
    "Lists the user flow guides: situations such as picking a shoe size, choosing dates, " +
    "confirming a delete or loading more results, where the right UI depends on a few " +
    "conditions. Call get_guide on one that matches the page or a region of it.",
  inputSchema: {
    type: "object",
    properties: { language: LANGUAGE_SCHEMA },
    additionalProperties: false,
  },
  run(args, context) {
    const language = readLanguage(args);
    return json({
      guides: context.catalog.guides.map((guide) => ({
        slug: guide.slug,
        title: guide.title[language],
        situation: guide.entry[language],
        methods: guide.methods.map((method) => method.name[language]),
        patterns: guide.related,
        url: siteUrl(context, language, guide.path),
      })),
    });
  },
};

const NO = { ko: "아니요", en: "no" } as const;
const OTHERWISE = { ko: "그 밖의 경우", en: "any other case" } as const;

/** Conditions as the guide page names them, e.g. "지울 메일: 광고 30통" or "휴지통 없음". */
function describeWhen(
  guide: CatalogFlowGuide,
  when: CatalogFlowWhen,
  language: CatalogLanguage,
): string[] {
  if (when.length === 0) return [OTHERWISE[language]];
  return when.map(({ condition, value }) => {
    const found = guide.conditions.find((candidate) => candidate.id === condition);
    if (!found) return `${condition}: ${value}`;
    const label = found.label[language];
    if (!found.values) return value === "true" ? label : `${label}: ${NO[language]}`;
    const named = found.values.find((candidate) => candidate.id === value);
    return `${label}: ${named ? named.label[language] : value}`;
  });
}

function describeRules(
  guide: CatalogFlowGuide,
  rules: readonly CatalogFlowRule[],
  language: CatalogLanguage,
) {
  return rules.map((rule) => ({
    when: describeWhen(guide, rule.when, language),
    choose: rule.choose[language],
    reason: rule.reason[language],
  }));
}

const getGuide: ToolDefinition = {
  name: "get_guide",
  title: "Get a user flow guide",
  description:
    "Returns a user flow guide: the conditions that change the answer, the methods with what " +
    "each does well and badly, and the rules the guide recommends from. Rules are read in order: " +
    "the first whose conditions all match the page applies. Notes apply when their conditions do.",
  inputSchema: {
    type: "object",
    properties: {
      slug: {
        type: "string",
        description: 'Guide slug from list_guides or get_pattern, e.g. "promo-mail-cleanup".',
      },
      language: LANGUAGE_SCHEMA,
    },
    required: ["slug"],
    additionalProperties: false,
  },
  run(args, context) {
    const slug = requireString(args, "slug");
    const language = readLanguage(args);
    const guide = context.catalog.guides.find((candidate) => candidate.slug === slug);
    if (!guide)
      return {
        isError: true,
        text: `No user flow guide has the slug "${slug}". Call list_guides to see the slugs.`,
      };
    return json({
      slug: guide.slug,
      title: guide.title[language],
      situation: guide.entry[language],
      steps: guide.steps[language],
      url: siteUrl(context, language, guide.path),
      conditions: guide.conditions.map((condition) => ({
        name: condition.label[language],
        ...(condition.values
          ? { options: condition.values.map((value) => value.label[language]) }
          : { options: [language === "ko" ? "예" : "yes", NO[language]] }),
      })),
      methods: guide.methods.map((method) => ({
        name: method.name[language],
        good: method.good[language],
        bad: method.bad[language],
      })),
      rules: describeRules(guide, guide.rules, language),
      notes: guide.notes.map((note) => ({
        when: describeWhen(guide, note.when, language),
        note: note.text[language],
      })),
      ...(guide.view
        ? {
            view: {
              name: guide.view.label[language],
              rules: describeRules(guide, guide.view.rules, language),
            },
          }
        : {}),
      patterns: guide.related.map((patternSlug) => {
        const pattern = findPattern(context.catalog, patternSlug);
        return pattern
          ? {
              slug: pattern.slug,
              name: pattern.name[language],
              url: siteUrl(context, language, pattern.path),
            }
          : { slug: patternSlug };
      }),
    });
  },
};

const getPatternSource: ToolDefinition = {
  name: "get_pattern_source",
  title: "Get a pattern's source code",
  description:
    "Returns the React + TypeScript + Tailwind CSS source of a component pattern and its usage " +
    "example. Components use only React and the default Tailwind palette, so they can be " +
    "copied into a project as they are. Demo copy is in Korean.",
  inputSchema: {
    type: "object",
    properties: { slug: { type: "string" } },
    required: ["slug"],
    additionalProperties: false,
  },
  async run(args, context) {
    const slug = requireString(args, "slug");
    const pattern = findPattern(context.catalog, slug);
    if (!pattern) return unknownSlug(context, slug);
    const sources = pattern.sourceFiles.length ? await context.loadSources(slug) : null;
    if (!sources)
      return {
        isError: true,
        text: `"${slug}" is a ${pattern.kind} entry without copy-ready source.`,
      };
    return {
      text: sources.files
        .map((file) => `// ${file.fileName} (${file.role})\n\`\`\`tsx\n${file.code}\n\`\`\``)
        .join("\n\n"),
    };
  },
};

export const TOOLS: readonly ToolDefinition[] = [
  planPage,
  auditPage,
  searchPatterns,
  recommendPatterns,
  getPattern,
  listTopics,
  listComparisons,
  getComparison,
  listGuides,
  getGuide,
  getPatternSource,
  reviewImplementation,
];

/** What `tools/list` returns for each tool. */
export function describeTools() {
  return TOOLS.map(({ name, title, description, inputSchema }) => ({
    name,
    title,
    description,
    inputSchema,
    annotations: { readOnlyHint: true, openWorldHint: false },
  }));
}

/** Runs a tool, or returns undefined when no tool has that name. */
export async function callTool(
  name: string,
  args: ToolArguments,
  context: ToolContext,
): Promise<ToolResult | undefined> {
  const tool = TOOLS.find((candidate) => candidate.name === name);
  if (!tool) return undefined;
  try {
    return await tool.run(args, context);
  } catch (error) {
    if (error instanceof ToolInputError) return { isError: true, text: error.message };
    throw error;
  }
}
