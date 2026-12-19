import { beforeAll, describe, expect, it } from "vitest";

import { buildMcpCatalog } from "@/server/mcp/buildCatalog";
import type { McpCatalog } from "@/server/mcp/catalogSchema";
import { SEARCH_CASES, type SearchCase } from "@/server/mcp/searchEvaluation";
import { callTool } from "@/server/mcp/tools";

let catalog: McpCatalog;

beforeAll(async () => {
  catalog = await buildMcpCatalog();
});

interface Outcome {
  readonly slugs: readonly string[];
  readonly hint: boolean;
}

async function search(testCase: SearchCase): Promise<Outcome> {
  const result = await callTool(
    "search_patterns",
    {
      query: testCase.query,
      language: testCase.language,
      kind: testCase.kind ?? "component",
      limit: 3,
    },
    { catalog, loadSources: async () => null, origin: "https://atlas.example" },
  );
  const body = JSON.parse(result?.text ?? "{}") as { results: { slug: string }[]; hint?: string };
  return { slugs: body.results.map((pattern) => pattern.slug), hint: body.hint !== undefined };
}

/** A vague request hits when the answer asks for something more specific. */
function isHit(testCase: SearchCase, outcome: Outcome): boolean {
  if (testCase.expected.length === 0) return outcome.hint;
  const top = outcome.slugs.slice(0, testCase.first ? 1 : 3);
  return testCase.expected.some((slug) => top.includes(slug));
}

describe("search_patterns evaluation set", () => {
  it("names real patterns and covers every category in both languages", () => {
    const slugs = new Set(catalog.patterns.map((pattern) => pattern.slug));
    for (const testCase of SEARCH_CASES)
      for (const slug of testCase.expected) expect(slugs, testCase.query).toContain(slug);
    expect(SEARCH_CASES.length).toBeGreaterThanOrEqual(30);
    for (const category of ["sentence", "keywords", "name", "vague"])
      for (const language of ["ko", "en"])
        expect(
          SEARCH_CASES.some((c) => c.category === category && c.language === language),
          `${category}/${language}`,
        ).toBe(true);
  });

  it.each(SEARCH_CASES.filter((testCase) => testCase.regression))(
    "keeps $query ($category) on target",
    async (testCase) => {
      const outcome = await search(testCase);
      expect(isHit(testCase, outcome), outcome.slugs.join(", ")).toBe(true);
    },
  );

  it("hits at least nine in ten cases overall", async () => {
    const misses: string[] = [];
    for (const testCase of SEARCH_CASES) {
      const outcome = await search(testCase);
      if (!isHit(testCase, outcome))
        misses.push(`${testCase.query} -> ${outcome.slugs.join(", ")}`);
    }
    expect(misses.length, misses.join("\n")).toBeLessThanOrEqual(
      Math.floor(SEARCH_CASES.length / 10),
    );
  });
});

describe("search_patterns with a slug", () => {
  it("ranks the pattern whose slug is the query first, for every pattern", async () => {
    const misses: string[] = [];
    for (const pattern of catalog.patterns) {
      const outcome = await search({
        query: pattern.slug,
        language: "en",
        kind: pattern.kind,
        category: "name",
        expected: [pattern.slug],
      });
      if (outcome.slugs[0] !== pattern.slug) misses.push(`${pattern.slug} -> ${outcome.slugs[0]}`);
    }
    expect(misses).toEqual([]);
  }, 60_000);
});
