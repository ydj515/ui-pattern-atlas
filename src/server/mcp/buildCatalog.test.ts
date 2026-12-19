import { describe, expect, it } from "vitest";

import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import type { AnyGuideRules } from "@/entities/flow-guide/model/rules";
import { PATTERNS } from "@/entities/pattern/catalog";
import { hasCopyReadySource } from "@/entities/pattern/model/pattern";
import { buildMcpCatalog, buildMcpSources } from "@/server/mcp/buildCatalog";
import { SEARCH_ALIASES } from "@/features/search-patterns/model/searchAliases";
import { parseCatalogSources, parseMcpCatalog } from "@/server/mcp/catalogSchema";
import { GUIDES } from "@/widgets/situation-guide/model/guides";

const HANGUL = /[가-힣]/;

describe("MCP catalog snapshot", () => {
  it("covers every pattern once with guidance in both languages", async () => {
    const catalog = parseMcpCatalog(JSON.parse(JSON.stringify(await buildMcpCatalog())));
    expect(catalog.patterns.map((pattern) => pattern.slug)).toEqual(
      PATTERNS.map((pattern) => pattern.slug),
    );
    for (const pattern of catalog.patterns) {
      expect(pattern.guide.ko.whenToUse.length, pattern.slug).toBeGreaterThan(0);
      expect(pattern.guide.en.whenToUse.length, pattern.slug).toBeGreaterThan(0);
      expect(pattern.summary.en, pattern.slug).not.toMatch(HANGUL);
      expect(pattern.guide.en.whenToUse.join(" "), pattern.slug).not.toMatch(HANGUL);
    }
  });

  it("places every pattern in a listed topic", async () => {
    const catalog = await buildMcpCatalog();
    const listed = new Set(catalog.topics.flatMap((topic) => topic.patterns));
    expect(catalog.patterns.filter((pattern) => !listed.has(pattern.slug))).toEqual([]);
    expect(catalog.topics.find((topic) => topic.id === "booking")?.section).toBe("situations");
  });

  it("links each published comparison to the patterns it compares", async () => {
    const catalog = await buildMcpCatalog();
    expect(catalog.comparisons.length).toBeGreaterThan(0);
    const slugs = new Set(catalog.patterns.map((pattern) => pattern.slug));
    for (const comparison of catalog.comparisons) {
      expect(comparison.path).toBe(`/compare/${comparison.slug}`);
      expect(
        comparison.patterns.every((slug) => slugs.has(slug)),
        comparison.slug,
      ).toBe(true);
      // Two sides, and the breakdown of the comparison page in both languages.
      expect(comparison.sides, comparison.slug).toHaveLength(2);
      for (const breakdown of [comparison.breakdown.ko, comparison.breakdown.en]) {
        expect(breakdown.shared.length, comparison.slug).toBeGreaterThan(0);
        expect(breakdown.differences.length, comparison.slug).toBeGreaterThan(0);
        expect(breakdown.summary.question, comparison.slug).not.toBe("");
      }
    }
  });

  it("searches with the same everyday words and product areas as the site", async () => {
    const catalog = await buildMcpCatalog();
    for (const pattern of catalog.patterns) {
      for (const term of SEARCH_ALIASES[pattern.slug] ?? [])
        expect(pattern.aliases, pattern.slug).toContain(term);
    }
    const dataTable = catalog.patterns.find((pattern) => pattern.slug === "data-table");
    expect(dataTable?.domains.primary).toContain("어드민");
  });

  it("publishes every user flow guide with the rule table its page recommends from", async () => {
    const catalog = await buildMcpCatalog();
    const slugs = new Set(catalog.patterns.map((pattern) => pattern.slug));
    expect(catalog.guides.map((guide) => guide.path)).toEqual(GUIDES.map((guide) => guide.path));
    for (const guide of catalog.guides) {
      const spec: AnyGuideRules =
        GUIDE_RULES[GUIDES.find((entry) => entry.path === guide.path)!.messages];
      expect(guide.rules, guide.slug).toHaveLength(spec.rules.length);
      expect(guide.methods, guide.slug).toHaveLength(spec.methods.length);
      expect(
        guide.related.every((slug) => slugs.has(slug)),
        guide.slug,
      ).toBe(true);
      // The English text is English, not the Korean copy left in place.
      for (const rule of guide.rules) expect(rule.reason.en, guide.slug).not.toMatch(HANGUL);
      for (const condition of guide.conditions)
        expect(condition.label.en, guide.slug).not.toMatch(HANGUL);
    }
  });

  it("publishes source for component patterns only", async () => {
    const sources = await buildMcpSources();
    const components = PATTERNS.filter((pattern) => pattern.kind !== "concept");
    expect(sources.map((entry) => entry.slug)).toEqual(components.map((pattern) => pattern.slug));
    // The catalog's code filter and card label offer exactly the entries MCP has source for.
    expect(PATTERNS.filter(hasCopyReadySource).map((pattern) => pattern.slug)).toEqual(
      sources.map((entry) => entry.slug),
    );
    const catalog = await buildMcpCatalog();
    for (const pattern of catalog.patterns) {
      const entry = PATTERNS.find(({ slug }) => slug === pattern.slug);
      expect(pattern.sourceFiles.length > 0, pattern.slug).toBe(
        entry !== undefined && hasCopyReadySource(entry),
      );
    }
    const toast = parseCatalogSources(sources.find((entry) => entry.slug === "toast"));
    expect(toast.files[0]?.code).toContain("export function");
    // get_pattern_source hands out the files as they work once copied into one folder.
    for (const entry of sources) {
      for (const file of entry.files) {
        expect(file.code, `${entry.slug}/${file.fileName}`).not.toMatch(/from\s*["']@\//);
      }
    }
  });

  it("rejects a snapshot that is not the catalog", () => {
    expect(() => parseMcpCatalog("<!doctype html>")).toThrow("unexpected shape");
    expect(() => parseCatalogSources({ slug: "toast" })).toThrow("unexpected shape");
  });
});
