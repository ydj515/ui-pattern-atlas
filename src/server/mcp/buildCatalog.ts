import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import type { AnyGuideRules, FactSpace, GuideRule } from "@/entities/flow-guide/model/rules";
import { PATTERNS } from "@/entities/pattern/catalog";
import {
  catalogSectionFor,
  COMPARISON_TOPIC,
  comparisonSlug,
  ROADMAP_PATTERN_TOPICS,
} from "@/entities/pattern/catalog/roadmap";
import { COMPARISON_BREAKDOWNS } from "@/entities/pattern/catalog/comparisons/comparisonBreakdowns";
import { findPatternByTerm } from "@/entities/pattern/catalog/roadmapLinks";
import { CATALOG_TEXT_EN } from "@/entities/pattern/i18n/en";
import englishAliases from "@/entities/pattern/i18n/en/aliases.json";
import {
  hasCopyReadySource,
  patternPath,
  type Pattern,
  type PatternGuide,
} from "@/entities/pattern/model/pattern";
import { SEARCH_ALIASES } from "@/features/search-patterns/model/searchAliases";
import { patternDomainTerms } from "@/features/search-patterns/model/searchDomains";
import { MESSAGES } from "@/shared/i18n/messages";
import { GUIDES } from "@/widgets/situation-guide/model/guides";
import type {
  Bilingual,
  CatalogComparison,
  CatalogFlowGuide,
  CatalogFlowRule,
  CatalogGuide,
  CatalogPattern,
  CatalogSources,
  CatalogTopic,
  McpCatalog,
} from "@/server/mcp/catalogSchema";

const englishAliasesBySlug: Readonly<Record<string, readonly string[] | undefined>> =
  englishAliases;

/** Keeps only the decision guidance; the reconstructed-example notes stay on the site. */
function toCatalogGuide(guide: PatternGuide): CatalogGuide {
  return {
    ...(guide.origin ? { origin: guide.origin } : {}),
    whenToUse: guide.whenToUse,
    whenNotToUse: guide.whenNotToUse,
    alternatives: guide.alternatives,
    accessibility: guide.accessibility,
  };
}

async function toCatalogPattern(pattern: Pattern): Promise<CatalogPattern> {
  const english = CATALOG_TEXT_EN.patterns[pattern.slug];
  const guideKo = await pattern.loadGuide();
  const loadEnglishGuide = CATALOG_TEXT_EN.guides[pattern.slug];
  const guideEn = loadEnglishGuide ? await loadEnglishGuide() : guideKo;
  // The same terms the site search uses, so an everyday word or a product area finds the same
  // patterns over MCP.
  const aliases = [
    ...new Set([
      ...pattern.aliases,
      ...(englishAliasesBySlug[pattern.slug] ?? []),
      ...(SEARCH_ALIASES[pattern.slug] ?? []),
    ]),
  ];
  const { primary, secondary } = patternDomainTerms(pattern);
  return {
    slug: pattern.slug,
    kind: pattern.kind ?? "component",
    path: patternPath(pattern),
    name: { ko: pattern.nameKo, en: pattern.name },
    topic: pattern.category,
    aliases,
    domains: { primary, secondary },
    tags: pattern.tags,
    summary: { ko: pattern.summary, en: english?.summary ?? pattern.summary },
    description: { ko: pattern.description, en: english?.description ?? pattern.description },
    guide: { ko: toCatalogGuide(guideKo), en: toCatalogGuide(guideEn) },
    sourceFiles: (pattern.sources ?? []).map(({ fileName, role }) => ({ fileName, role })),
  };
}

function buildTopics(): CatalogTopic[] {
  return ROADMAP_PATTERN_TOPICS.map((topic) => {
    const english = CATALOG_TEXT_EN.topics[topic.id];
    return {
      id: topic.id,
      section: catalogSectionFor(topic)?.id ?? null,
      name: { ko: topic.nameKo, en: english?.name ?? topic.nameKo },
      description: { ko: topic.description, en: english?.description ?? topic.description },
      patterns: PATTERNS.filter((pattern) => pattern.category === topic.id).map(
        (pattern) => pattern.slug,
      ),
    };
  }).filter((topic) => topic.patterns.length > 0);
}

function buildComparisons(): CatalogComparison[] {
  const { groups, descriptions, breakdowns } = CATALOG_TEXT_EN.comparisons;
  return (COMPARISON_TOPIC?.entries ?? [])
    .filter((entry) => entry.priority === "완료")
    .map((entry) => {
      const slug = comparisonSlug(entry);
      const breakdown = COMPARISON_BREAKDOWNS[slug];
      if (!breakdown) throw new Error(`The comparison "${slug}" has no breakdown.`);
      const namesKo = entry.nameKo.split(" / ");
      const sides = entry.name.split(" / ").map((term, index) => {
        const patternSlug = findPatternByTerm(term)?.slug;
        return {
          name: { ko: namesKo[index] ?? term, en: term },
          ...(patternSlug ? { slug: patternSlug } : {}),
        };
      });
      const patterns = sides.flatMap((side) => (side.slug ? [side.slug] : []));
      return {
        slug,
        path: `/compare/${slug}`,
        group: { ko: entry.group, en: groups[entry.group] ?? entry.group },
        title: { ko: entry.nameKo, en: entry.name },
        description: { ko: entry.description, en: descriptions[entry.name] ?? entry.description },
        patterns: [...new Set(patterns)],
        sides,
        breakdown: { ko: breakdown, en: breakdowns[slug] ?? breakdown },
      };
    });
}

/** The catalog snapshot served to MCP clients, in both site languages. */
export async function buildMcpCatalog(): Promise<McpCatalog> {
  return {
    patterns: await Promise.all(PATTERNS.map(toCatalogPattern)),
    topics: buildTopics(),
    comparisons: buildComparisons(),
    guides: buildGuides(),
  };
}

type Copy = Readonly<Record<string, unknown>>;

function requireText(value: unknown, what: string): string {
  if (typeof value !== "string" || value.length === 0)
    throw new Error(`A user flow guide has no text for ${what}.`);
  return value;
}

function entry(map: unknown, key: string): unknown {
  return typeof map === "object" && map !== null ? (map as Copy)[key] : undefined;
}

/** The user flow guides with the rule tables their pages recommend from, in both languages. */
function buildGuides(): CatalogFlowGuide[] {
  return GUIDES.map(({ path, messages: key }) => {
    const spec: AnyGuideRules = GUIDE_RULES[key];
    const copies = {
      ko: MESSAGES.ko[key] as unknown as Copy,
      en: MESSAGES.en[key] as unknown as Copy,
    };
    const both = (what: string, read: (copy: Copy) => unknown): Bilingual => ({
      ko: requireText(read(copies.ko), `${key} ${what}`),
      en: requireText(read(copies.en), `${key} ${what}`),
    });
    const when = (rule: { readonly when: Readonly<Record<string, unknown>> }) =>
      Object.entries(rule.when).map(([condition, value]) => ({ condition, value: String(value) }));
    const toRule = (
      rule: GuideRule<FactSpace, string, string>,
      choose: (copy: Copy) => unknown,
      reason: (copy: Copy) => unknown,
    ): CatalogFlowRule => ({
      when: when(rule),
      choose: both(rule.choose, choose),
      reason: both(rule.reason, reason),
    });
    return {
      slug: path.replace(/^\/guides\//, ""),
      path,
      title: both("title", (copy) => copy["title"]),
      entry: both("entry", (copy) => copy["entry"]),
      steps: { ko: copies.ko["steps"] as string[], en: copies.en["steps"] as string[] },
      conditions: Object.entries(spec.conditions).map(([id, { label, values }]) => ({
        id,
        label: both(label, (copy) => copy[label]),
        ...(values === undefined
          ? {}
          : {
              values: (spec.facts[id] ?? []).map((value) => {
                const name = (copy: Copy) => {
                  const named = copy[values];
                  return typeof named === "function"
                    ? (named as (value: unknown) => unknown)(value)
                    : entry(named, String(value));
                };
                return { id: String(value), label: both(`${id} ${String(value)}`, name) };
              }),
            }),
      })),
      methods: spec.methods.map((method) => ({
        name: both(method, (copy) => copy[method]),
        good: both(`${method} good`, (copy) => entry(entry(copy["tradeoffs"], method), "good")),
        bad: both(`${method} bad`, (copy) => entry(entry(copy["tradeoffs"], method), "bad")),
      })),
      rules: spec.rules.map((rule) =>
        toRule(
          rule,
          (copy) => copy[rule.choose],
          (copy) => entry(copy["reasons"], rule.reason) ?? copy[rule.reason],
        ),
      ),
      notes: (spec.notes ?? []).map((note) => ({
        when: when(note),
        text: both(note.note, (copy) => copy[note.note]),
      })),
      ...(spec.also
        ? {
            view: {
              label: both("viewLabel", (copy) => copy["viewLabel"]),
              rules: spec.also.map((rule) =>
                toRule(
                  rule,
                  (copy) => entry(copy["views"], rule.choose),
                  (copy) => entry(copy["viewReasons"], rule.reason),
                ),
              ),
            },
          }
        : {}),
      related: spec.related,
    };
  });
}

/** Copy-ready source files of every component pattern; concept entries have none. */
export async function buildMcpSources(): Promise<CatalogSources[]> {
  return Promise.all(
    PATTERNS.filter(hasCopyReadySource).map(async (pattern) => ({
      slug: pattern.slug,
      files: await Promise.all(
        (pattern.sources ?? []).map(async ({ fileName, role, load }) => ({
          fileName,
          role,
          code: (await load()).default,
        })),
      ),
    })),
  );
}
