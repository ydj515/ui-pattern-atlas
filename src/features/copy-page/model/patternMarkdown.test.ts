import { beforeAll, describe, expect, it } from "vitest";

import { findPatternBySlug, PATTERNS } from "@/entities/pattern/catalog";
import { patternPath } from "@/entities/pattern/model/pattern";
import { loadCatalogText, localizePattern } from "@/entities/pattern/i18n/catalogText";
import {
  buildPatternMarkdown,
  loadPatternMarkdown,
  siteUrl,
} from "@/features/copy-page/model/patternMarkdown";

const PAGE_URL = "https://atlas.example/patterns/tabs?q=tab#accessibility";

function requirePattern(slug: string) {
  const pattern = findPatternBySlug(slug);
  if (!pattern) throw new Error(`Missing pattern: ${slug}`);
  return pattern;
}

describe("buildPatternMarkdown", () => {
  it("renders every page section with the implementation inlined", async () => {
    const tabs = requirePattern("tabs");
    const markdown = buildPatternMarkdown(
      tabs,
      await tabs.loadGuide(),
      [{ fileName: "Tabs.tsx", role: "Component", code: "export const a = 1;\n\n" }],
      PAGE_URL,
    );

    expect(markdown).toContain("# 탭 (Tabs)");
    expect(markdown).toContain("Source: https://atlas.example/patterns/tabs\n");
    expect(markdown).toContain("## When to use\n\n- 상세 정보");
    expect(markdown).toContain("## When not to use");
    expect(markdown).toContain(
      "[세그먼트 컨트롤](https://atlas.example/patterns/segmented-control): 같은 데이터의 보기 방식 전환",
    );
    expect(markdown).toContain("### Component: Tabs.tsx\n\n```tsx\nexport const a = 1;\n```");
    expect(markdown).toContain("## Accessibility");
    expect(markdown).not.toContain("Tech:");
    expect(markdown.endsWith("\n")).toBe(true);
  });

  it("uses a longer fence when the code contains backticks", async () => {
    const tabs = requirePattern("tabs");
    const markdown = buildPatternMarkdown(
      tabs,
      await tabs.loadGuide(),
      [{ fileName: "a.ts", role: "Usage", code: "const s = ```nested```;" }],
      PAGE_URL,
    );

    expect(markdown).toContain("````ts\nconst s = ```nested```;\n````");
  });

  it("omits the implementation section when there are no sources", async () => {
    const tabs = requirePattern("tabs");
    const markdown = buildPatternMarkdown(tabs, await tabs.loadGuide(), [], PAGE_URL);

    expect(markdown).not.toContain("## Implementation");
  });
});

describe("loadPatternMarkdown", () => {
  it("loads each source file of a component pattern", async () => {
    const pattern = requirePattern("tabs");
    const markdown = await loadPatternMarkdown(pattern, PAGE_URL);

    expect(markdown).toContain("## Implementation");
    expect(markdown).toContain(
      `: ${pattern.kind === "concept" ? "" : pattern.sources[0]?.fileName}`,
    );
    // The usage file imports the component beside it, as it works once copied.
    expect(markdown).toContain('from "./Tabs";');
    expect(markdown).not.toContain('from "@/');
  });

  it("skips implementation files for a concept entry", async () => {
    const markdown = await loadPatternMarkdown(requirePattern("decoy-effect"), PAGE_URL);

    expect(markdown).not.toContain("## Implementation");
    expect(markdown).toContain("## Accessibility");
  });

  it("includes the reconstructed service example and official source link when present", async () => {
    const markdown = await loadPatternMarkdown(
      requirePattern("hicks-law"),
      "https://atlas.example/concepts/hicks-law",
    );

    expect(markdown).toContain(
      "Service example: 구글 · 첫 화면에 검색창 하나만 두기 (공식 동작을 바탕으로 재구성한 예시)",
    );
    expect(markdown).toContain("[Google 검색 고객센터](https://support.google.com/websearch)");
  });
});

describe("alternative links", () => {
  const alternativesOf = (markdown: string) =>
    markdown.slice(
      markdown.indexOf("## Alternatives"),
      markdown.indexOf("\n## ", markdown.indexOf("## Alternatives") + 1),
    );

  it.each([
    [
      "kebab",
      "https://atlas.example/concepts/kebab?q=menu#alternatives",
      "드롭다운 메뉴",
      "https://atlas.example/patterns/dropdown-menu",
    ],
    [
      "blur",
      "https://atlas.example/patterns/blur/",
      "글래스모피즘",
      "https://atlas.example/concepts/glassmorphism",
    ],
    ["tabs", PAGE_URL, "세그먼트 컨트롤", "https://atlas.example/patterns/segmented-control"],
  ])("link from %s to the target's own address", async (slug, pageUrl, name, href) => {
    const markdown = await loadPatternMarkdown(requirePattern(slug), pageUrl);
    expect(alternativesOf(markdown)).toContain(`[${name}](${href})`);
  });

  it("keeps the English prefix when a concept links to a component", async () => {
    await loadCatalogText("en");
    const kebab = localizePattern(requirePattern("kebab"), "en");
    const markdown = await loadPatternMarkdown(
      kebab,
      "https://atlas.example/en/concepts/kebab",
      "en",
    );
    expect(alternativesOf(markdown)).toMatch(
      /\]\(https:\/\/atlas\.example\/en\/patterns\/dropdown-menu\)/,
    );
  });

  it("points every alternative of every entry at the target's own address", async () => {
    const wrong: string[] = [];
    for (const pattern of PATTERNS) {
      const pageUrl = `https://atlas.example/en${patternPath(pattern)}`;
      const markdown = buildPatternMarkdown(pattern, await pattern.loadGuide(), [], pageUrl, "en");
      const links = [...alternativesOf(markdown).matchAll(/\]\((https:[^)]+)\)/g)].map((m) => m[1]);
      const expected = (await pattern.loadGuide()).alternatives
        .map((alternative) => (alternative.slug ? findPatternBySlug(alternative.slug) : undefined))
        .filter((target) => target !== undefined)
        .map((target) => siteUrl(pageUrl, patternPath(target)));
      if (
        links.join() !== expected.join() ||
        expected.some((href) => !href.startsWith("https://atlas.example/en/"))
      )
        wrong.push(pattern.slug);
    }
    expect(wrong).toEqual([]);
  }, 30_000);

  it("leaves an alternative without a page as plain text", async () => {
    const tabs = requirePattern("tabs");
    const guide = await tabs.loadGuide();
    const markdown = buildPatternMarkdown(
      tabs,
      { ...guide, alternatives: [{ name: "직접 구현", reason: "맞는 패턴이 없을 때" }] },
      [],
      PAGE_URL,
    );
    expect(markdown).toContain("## Alternatives\n\n- 직접 구현: 맞는 패턴이 없을 때\n");
  });
});

describe("English page copy", () => {
  beforeAll(() => loadCatalogText("en"));

  it("titles the page once in English and writes the guidance in English", async () => {
    const tabs = localizePattern(requirePattern("tabs"), "en");
    const markdown = await loadPatternMarkdown(
      tabs,
      "https://atlas.example/en/patterns/tabs",
      "en",
    );
    expect(markdown.startsWith("# Tabs\n")).toBe(true);
    expect(markdown).toContain(
      "## When to use\n\n- You split different aspects of the same thing, such as details, reviews, and shipping.",
    );
    expect(markdown).toContain(
      "[Segmented Control](https://atlas.example/en/patterns/segmented-control)",
    );
  });
});
