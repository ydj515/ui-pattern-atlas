import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import {
  latestAdditions,
  PATTERN_RELEASES,
  releaseUrl,
  resolveReleases,
} from "@/entities/pattern/catalog/releases";

const ROOT_DIR = resolve(import.meta.dirname, "../../../..");
const CHANGELOG = readFileSync(resolve(ROOT_DIR, "CHANGELOG.md"), "utf8");

/** Each released version in CHANGELOG.md with its date and its Added section. */
function changelogReleases() {
  const headings = [...CHANGELOG.matchAll(/^## (\d+\.\d+\.\d+) - (\d{4}-\d{2}-\d{2})$/gm)];
  return headings.map((heading, index) => {
    const end = headings[index + 1]?.index ?? CHANGELOG.length;
    const section = CHANGELOG.slice(heading.index, end);
    const added = /^### Added\n([\s\S]*?)(?=^### |(?![\s\S]))/m.exec(section)?.[1] ?? "";
    return { version: heading[1], date: heading[2], added };
  });
}

/** "26 patterns" at the start of an Added entry: the number of patterns that release added. */
function addedPatternCount(added: string): number {
  const counts = [...added.matchAll(/^- (\d+) (?:new )?patterns?\b/gm)].map((match) =>
    Number(match[1]),
  );
  return counts.reduce((total, value) => total + value, 0);
}

describe("pattern releases", () => {
  it("lists every release after 1.0.0 in CHANGELOG.md, newest first, with its date", () => {
    const fromChangelog = changelogReleases()
      .filter((release) => release.version !== "1.0.0")
      .map(({ version, date }) => ({ version, date }));
    expect(PATTERN_RELEASES.map(({ version, date }) => ({ version, date }))).toEqual(fromChangelog);
  });

  it("adds as many patterns as each CHANGELOG section says", () => {
    const added = new Map(
      changelogReleases().map((release) => [release.version, addedPatternCount(release.added)]),
    );
    expect(PATTERN_RELEASES.map((release) => [release.version, release.added.length])).toEqual(
      PATTERN_RELEASES.map((release) => [release.version, added.get(release.version)]),
    );
    expect(PATTERN_RELEASES.find((release) => release.version === "1.4.1")?.added).toHaveLength(26);
  });

  it("names only patterns in the catalog, each in one release", () => {
    const slugs = PATTERN_RELEASES.flatMap((release) => release.added);
    expect(slugs.filter((slug) => !findPatternBySlug(slug))).toEqual([]);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("leaves out patterns that only moved topics in 1.4.1", () => {
    for (const moved of ["seat-map", "social-sign-in", "splash-screen", "divider", "undo"]) {
      expect(findPatternBySlug(moved)).toBeDefined();
    }
    const added = PATTERN_RELEASES.find((release) => release.version === "1.4.1")?.added ?? [];
    for (const moved of ["seat-map", "social-sign-in", "splash-screen", "divider", "undo"]) {
      expect(added).not.toContain(moved);
    }
  });

  it("skips a slug that no longer names a pattern and keeps releases without additions", () => {
    const resolved = resolveReleases([
      { version: "9.1.0", date: "2027-01-02", added: [] },
      { version: "9.0.0", date: "2027-01-01", added: ["modal-dialog", "no-such-pattern"] },
    ]);
    expect(resolved.map((release) => release.patterns.map((pattern) => pattern.slug))).toEqual([
      [],
      ["modal-dialog"],
    ]);
    expect(latestAdditions(resolved)?.version).toBe("9.0.0");
    expect(latestAdditions(resolveReleases([]))).toBeUndefined();
  });

  it("links each release to its GitHub release", () => {
    expect(releaseUrl("1.4.1")).toBe(
      "https://github.com/ydj515/ui-pattern-atlas/releases/tag/v1.4.1",
    );
  });
});
