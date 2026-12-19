import { beforeAll, describe, expect, it } from "vitest";

import { findPatternBySlug, PATTERNS } from "@/entities/pattern/catalog";
import { loadCatalogText, localizePattern } from "@/entities/pattern/i18n/catalogText";
import type { PatternSource } from "@/entities/pattern/model/pattern";
import { bundleBlob, buildPatternBundle } from "@/features/download-bundle/model/patternBundle";
import { compileInIsolation } from "@/test/compileInIsolation";
import { readZip } from "@/test/readZip";

function componentPattern(slug: string) {
  const pattern = findPatternBySlug(slug);
  if (!pattern || pattern.kind === "concept") throw new Error(`${slug} has no component files`);
  return pattern;
}

async function unzip(blob: Blob) {
  return readZip(new Uint8Array(await blob.arrayBuffer()));
}

const PAGE = "https://ui-pattern-atlas.pages.dev/patterns/dropdown-menu";

beforeAll(() => loadCatalogText("en"));

describe("pattern bundle", () => {
  it("puts the component, its usage and a README under the pattern's folder", async () => {
    const pattern = componentPattern("dropdown-menu");
    const bundle = await buildPatternBundle(pattern, pattern.sources, "ko", PAGE);
    expect(bundle.fileName).toBe("dropdown-menu.zip");

    const files = await unzip(bundleBlob(bundle));
    expect(files.map((file) => file.path)).toEqual([
      "dropdown-menu/DropdownMenu.tsx",
      "dropdown-menu/DropdownMenuDemo.tsx",
      "dropdown-menu/README.md",
    ]);
    // The same portable text the page shows and copies, with no Atlas `@/` imports.
    const shown = await Promise.all(
      pattern.sources.map(async (source) => (await source.load()).default),
    );
    expect(files.slice(0, 2).map((file) => file.content)).toEqual(shown);
    expect(files.some((file) => file.content.includes('"@/'))).toBe(false);
  });

  it("writes the README in the page language with the setup it needs", async () => {
    const pattern = componentPattern("dropdown-menu");
    const [ko, en] = await Promise.all(
      (["ko", "en"] as const).map(async (locale) => {
        const bundle = await buildPatternBundle(
          localizePattern(pattern, locale),
          pattern.sources,
          locale,
          PAGE,
        );
        return bundle.entries.find((entry) => entry.path.endsWith("README.md"))?.content ?? "";
      }),
    );
    for (const readme of [ko, en]) {
      expect(readme).toContain("React 19");
      expect(readme).toContain("TypeScript");
      expect(readme).toContain("Tailwind CSS v4");
      expect(readme).toContain("- `DropdownMenu.tsx` (Component)");
      expect(readme).toContain("- `DropdownMenuDemo.tsx` (Usage)");
      expect(readme).toContain(
        'import { DropdownMenuDemo } from "./components/dropdown-menu/DropdownMenuDemo";',
      );
      expect(readme).toContain(PAGE);
    }
    expect(ko).toMatch(/^# 드롭다운 메뉴\n/);
    expect(ko).toContain("## 사용 방법");
    expect(en).toMatch(/^# Dropdown Menu\n/);
    expect(en).toContain("## Use");
    expect(en).not.toMatch(/[가-힣]/);
  });

  it("unzips into folders that compile without Atlas path aliases", async () => {
    const slugs = ["dropdown-menu", "tabs", "modal-dialog", "combobox"];
    const folders = await Promise.all(
      slugs.map(async (slug) => {
        const pattern = componentPattern(slug);
        const bundle = await buildPatternBundle(pattern, pattern.sources, "en", PAGE);
        const files = await unzip(bundleBlob(bundle));
        return {
          slug,
          files: files
            .filter((file) => /\.tsx?$/.test(file.path))
            .map((file) => ({
              fileName: file.path.slice(slug.length + 1),
              code: file.content,
            })),
        };
      }),
    );
    expect(compileInIsolation(folders)).toEqual([]);
  }, 60_000);

  it("offers a bundle for every pattern with files and none for concepts", () => {
    const concepts = PATTERNS.filter((pattern) => pattern.kind === "concept");
    expect(concepts.length).toBeGreaterThan(0);
    expect(concepts.every((pattern) => pattern.sources === undefined)).toBe(true);
  });

  it("fails as a whole when a file cannot be loaded", async () => {
    const pattern = componentPattern("dropdown-menu");
    const broken: PatternSource[] = [
      ...pattern.sources.slice(0, 1),
      { fileName: "Missing.tsx", role: "Usage", load: () => Promise.reject(new Error("offline")) },
    ];
    await expect(buildPatternBundle(pattern, broken, "ko", PAGE)).rejects.toThrow("offline");
  });
});
