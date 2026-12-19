import { beforeAll, describe, expect, it } from "vitest";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { loadCatalogText, localizePattern } from "@/entities/pattern/i18n/catalogText";
import {
  buildPatternMarkdown,
  loadPatternMarkdown,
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
