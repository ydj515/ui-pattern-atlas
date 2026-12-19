import { describe, expect, it } from "vitest";

import { matchesSearchField } from "@/features/search-patterns/model/searchPatterns";
import { buildMcpCatalog } from "@/server/mcp/buildCatalog";
import { callTool, type ToolContext } from "@/server/mcp/tools";
import { containsAsciiWord, normalizeSearchText, toSearchField } from "@/shared/lib/searchText";

/**
 * The site and MCP fold text and find short Latin words the same way. They differ on purpose in
 * one place: the site searches while you type, so a three-letter word only needs to start a
 * word; MCP reads finished sentences, so it always needs the whole word.
 */
describe("site and MCP search", () => {
  const context = async (): Promise<ToolContext> => ({
    catalog: await buildMcpCatalog(),
    loadSources: () => Promise.resolve(null),
    origin: "https://atlas.example",
  });

  async function mcpSlugs(query: string, ctx: ToolContext): Promise<string[]> {
    const result = await callTool(
      "search_patterns",
      { query, language: "en", kind: "all", limit: 20 },
      ctx,
    );
    const body = JSON.parse(result?.text ?? "{}") as { results?: { slug: string }[] };
    return body.results?.map((pattern) => pattern.slug) ?? [];
  }

  it("agree that a spaced, hyphenated or dotted name is the same name", async () => {
    const ctx = await context();
    for (const query of ["bottom sheet", "Bottom-Sheet", "bottomsheet"]) {
      expect(await mcpSlugs(query, ctx)).toContain("bottom-sheet");
    }
    const field = toSearchField("Bottom Sheet");
    for (const query of ["bottom sheet", "Bottom-Sheet", "bottomsheet"]) {
      expect(matchesSearchField(field, normalizeSearchText(query))).toBe(true);
    }
  }, 60_000);

  it("agree that a short word does not match inside a longer one", async () => {
    const ctx = await context();
    expect(await mcpSlugs("ott", ctx)).not.toContain("bottom-sheet");
    expect(matchesSearchField(toSearchField("Bottom Sheet"), "ott")).toBe(false);
  }, 60_000);

  it("differ on a three-letter word that only starts a longer one", () => {
    const field = toSearchField("Tabs");
    // The site, while typing "tab", already shows Tabs.
    expect(matchesSearchField(field, "tab")).toBe(true);
    // Asked for whole words, as MCP always is, it does not.
    expect(matchesSearchField(field, "tab", true)).toBe(false);
    expect(containsAsciiWord(field.raw, "tab")).toBe(false);
  });
});
