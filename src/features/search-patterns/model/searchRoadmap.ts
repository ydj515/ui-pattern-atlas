import { COMPARISON_GUIDES } from "@/entities/pattern/catalog/comparisons/comparisonGuides";
import {
  comparisonSlug,
  type RoadmapEntry,
  type RoadmapTopic,
} from "@/entities/pattern/catalog/roadmap";
import { findPatternByTerm, patternForRoadmapEntry } from "@/entities/pattern/catalog/roadmapLinks";
import {
  comparisonGroupName,
  comparisonQuestion,
  roadmapEntryText,
  topicName,
} from "@/entities/pattern/i18n/catalogText";
import {
  fallbackToken,
  matchesSearchField,
  patternSearchAliases,
} from "@/features/search-patterns/model/searchPatterns";
import type { Locale } from "@/shared/i18n/locale";
import { normalizeSearchText, toSearchField, type SearchField } from "@/shared/lib/searchText";

/** Search-only aliases for comparison sides that do not correspond to a standalone pattern. */
const COMPARISON_SEARCH_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "archive-delete": ["아카이브", "보관함", "보관 처리", "archive"],
  "modal-dialog-full-screen-page": ["풀스크린 페이지", "전체 화면 전환", "full screen"],
  "numeric-keypad-keyboard": ["모바일 키보드", "시스템 키보드", "쿼티 키보드", "qwerty"],
};

interface CachedEntryFields {
  readonly terms: readonly SearchField[];
  readonly prose: readonly SearchField[];
}

const entryFieldsByLocale: Readonly<Record<Locale, WeakMap<RoadmapEntry, CachedEntryFields>>> = {
  ko: new WeakMap(),
  en: new WeakMap(),
};

function matchesTokenInField(
  field: SearchField,
  token: string,
  strictShortAscii: boolean,
): boolean {
  if (matchesSearchField(field, token, strictShortAscii)) return true;
  const fallback = fallbackToken(token);
  return fallback !== null && matchesSearchField(field, fallback, strictShortAscii);
}

function getRoadmapEntryFields(
  topic: RoadmapTopic,
  entry: RoadmapEntry,
  locale: Locale,
): CachedEntryFields {
  const cache = entryFieldsByLocale[locale];
  const cached = cache.get(entry);
  if (cached) return cached;

  const localizedDescription = roadmapEntryText(topic, entry, locale).description;
  const terms: string[] = [entry.nameKo, entry.name, topic.nameKo, topicName(topic, locale)];
  const prose: string[] = [entry.description];
  if (localizedDescription !== entry.description) prose.push(localizedDescription);

  if (topic.kind === "비교") {
    const slug = comparisonSlug(entry);
    const koreanQuestion = COMPARISON_GUIDES[slug]?.question ?? "";
    const localizedQuestion = comparisonQuestion(slug, koreanQuestion, locale);
    terms.push(entry.group, comparisonGroupName(entry.group, locale));
    if (koreanQuestion) prose.push(koreanQuestion);
    if (localizedQuestion && localizedQuestion !== koreanQuestion) prose.push(localizedQuestion);
    const extra = COMPARISON_SEARCH_ALIASES[slug];
    if (extra) terms.push(...extra);

    for (const side of entry.name.split(" / ")) {
      const pattern = findPatternByTerm(side);
      if (!pattern) continue;
      terms.push(pattern.name, pattern.nameKo, ...patternSearchAliases(pattern));
    }
  } else {
    const pattern = patternForRoadmapEntry(topic, entry);
    if (pattern) {
      terms.push(...patternSearchAliases(pattern));
      prose.push(pattern.summary, pattern.description);
      if (pattern.example) {
        terms.push(pattern.example.service);
        prose.push(pattern.example.title);
      }
    }
  }

  const fields: CachedEntryFields = {
    terms: terms.filter(Boolean).map(toSearchField),
    prose: prose.filter(Boolean).map(toSearchField),
  };
  cache.set(entry, fields);
  return fields;
}

export function roadmapMatcher(query: string) {
  const tokens = query.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  return (...fields: readonly string[]) => {
    if (tokens.length === 0) return true;
    const searchableFields = fields.filter(Boolean).map(toSearchField);
    return tokens.every((token) =>
      searchableFields.some((field) => matchesTokenInField(field, token, false)),
    );
  };
}

/**
 * Matches a roadmap or comparison entry using its names, descriptions, questions, and all
 * everyday aliases and domain terms inherited from its linked pattern(s).
 */
export function roadmapEntryMatcher(query: string, locale: Locale) {
  const tokens = query.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  return (topic: RoadmapTopic, entry: RoadmapEntry) => {
    if (tokens.length === 0) return true;
    const { terms, prose } = getRoadmapEntryFields(topic, entry, locale);
    return tokens.every(
      (token) =>
        terms.some((field) => matchesTokenInField(field, token, false)) ||
        prose.some((field) => matchesTokenInField(field, token, true)),
    );
  };
}
