import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

// The project alias covers src/ only, and this script runs under plain Node in the release
// workflow, so it stays in scripts/ next to its test.
// eslint-disable-next-line @typescript-eslint/no-restricted-imports
import { changelogSection, mentionUsers, unwrapSoftBreaks } from "./release-notes";

const ROOT_DIR = resolve(import.meta.dirname, "..");

const SAMPLE = `# Changelog

Intro.

## 1.1.0 - 2026-12-08

### Added

- New thing.

## 1.0.0 - 2026-12-07

First release.
`;

describe("changelogSection", () => {
  it("returns a version's section up to the next version heading", () => {
    expect(changelogSection(SAMPLE, "v1.1.0")).toBe("### Added\n\n- New thing.");
  });

  it("returns the last section up to the end of the file", () => {
    expect(changelogSection(SAMPLE, "1.0.0")).toBe("First release.");
  });

  it("does not match a version that only starts the same way", () => {
    expect(() => changelogSection(SAMPLE, "v1.1")).toThrow('no "## 1.1" section');
    expect(() => changelogSection("## 1.1.0-beta.1\n\nBeta.", "1.1.0")).toThrow(
      'no "## 1.1.0" section',
    );
  });

  it("ignores headings inside fenced code blocks", () => {
    const changelog = [
      "## 1.2.0",
      "",
      "- Example:",
      "",
      "  ```md",
      "  ## 1.1.0",
      "  ```",
      "",
      "~~~md",
      "## Example",
      "```",
      "## Still inside the tilde fence",
      "~~~",
      "",
      "- After the blocks.",
      "",
      "## 1.1.0",
      "",
      "Older.",
    ].join("\n");

    const section = changelogSection(changelog, "v1.2.0");
    expect(section).toContain("## Still inside the tilde fence");
    expect(section.endsWith("- After the blocks.")).toBe(true);
    expect(changelogSection(changelog, "v1.1.0")).toBe("Older.");
  });

  it("does not treat inline code at the start of a line as a fence", () => {
    const changelog = [
      "## 1.2.0",
      "",
      "```flag``` is now supported.",
      "",
      "## 1.1.0",
      "",
      "Older.",
    ].join("\n");

    expect(changelogSection(changelog, "v1.2.0")).toBe("```flag``` is now supported.");
    expect(changelogSection(changelog, "v1.1.0")).toBe("Older.");
  });

  it("fails on an empty section", () => {
    expect(() => changelogSection("## 1.2.0\n\n## 1.1.0\n\nText.", "v1.2.0")).toThrow(
      'section "## 1.2.0" is empty',
    );
  });
});

describe("unwrapSoftBreaks", () => {
  it("joins the wrapped lines of paragraphs and list items", () => {
    const markdown = [
      "Release notes:",
      "[English](en.md) ·",
      "[Korean](ko.md)",
      "",
      "### Fixed",
      "",
      "- Cursors no longer draw over the bar",
      "  ([#29](url)). Thanks to",
      "  @someone.",
      "- Second item",
      "  continues.",
    ].join("\n");

    expect(unwrapSoftBreaks(markdown)).toBe(
      [
        "Release notes: [English](en.md) · [Korean](ko.md)",
        "",
        "### Fixed",
        "",
        "- Cursors no longer draw over the bar ([#29](url)). Thanks to @someone.",
        "- Second item continues.",
      ].join("\n"),
    );
  });

  it("keeps code blocks, tables, headings and hard breaks as they are", () => {
    const markdown = [
      "- Connect with:",
      "",
      "  ```sh",
      "  claude mcp add",
      "    --transport http",
      "  ```",
      "",
      "| A | B |",
      "| - | - |",
      "### Heading",
      "Line with a hard break  ",
      "next line\\",
      "last line",
    ].join("\n");

    expect(unwrapSoftBreaks(markdown)).toBe(markdown);
  });

  it("keeps indented code blocks as they are", () => {
    const markdown = ["Run:", "", "    echo first", "    echo second", "", "    echo third"].join(
      "\n",
    );

    expect(unwrapSoftBreaks(markdown)).toBe(markdown);
  });

  it("joins a wrapped line indented under a list item, which is not code", () => {
    expect(unwrapSoftBreaks("- Item\n    continued.")).toBe("- Item continued.");
  });

  it("keeps Setext underlines and thematic breaks apart from the prose after them", () => {
    const markdown = [
      "Release highlights",
      "------------------",
      "First paragraph.",
      "",
      "Title",
      "=====",
      "Text.",
      "",
      "---",
      "After.",
    ].join("\n");

    expect(unwrapSoftBreaks(markdown)).toBe(markdown);
  });

  it("keeps link reference definitions on their own lines", () => {
    const markdown = [
      "See [the issue][issue] and [the patch][patch].",
      "",
      "[issue]: https://example.com/issues/29",
      "[patch]: https://example.com/pull/30",
    ].join("\n");

    expect(unwrapSoftBreaks(markdown)).toBe(markdown);
  });
});

describe("mentionUsers", () => {
  it("turns profile links into mentions", () => {
    expect(
      mentionUsers(
        "Thanks to [@sysilion](https://github.com/sysilion) and [@Some-One](https://github.com/some-one/).",
      ),
    ).toBe("Thanks to @sysilion and @Some-One.");
  });

  it("keeps links whose text is not the linked user, and other links", () => {
    const markdown = [
      "[@alice](https://github.com/bob)",
      "[@alice](https://github.com/alice/repo)",
      "[alice](https://github.com/alice)",
      "[#30](https://github.com/ydj515/ui-pattern-atlas/pull/30)",
    ].join("\n");

    expect(mentionUsers(markdown)).toBe(markdown);
  });

  it("leaves code blocks and inline code alone", () => {
    const markdown = [
      "`[@alice](https://github.com/alice)` by [@alice](https://github.com/alice)",
      "",
      "```md",
      "[@alice](https://github.com/alice)",
      "```",
    ].join("\n");

    expect(mentionUsers(markdown)).toBe(
      [
        "`[@alice](https://github.com/alice)` by @alice",
        "",
        "```md",
        "[@alice](https://github.com/alice)",
        "```",
      ].join("\n"),
    );
  });
});

describe("CHANGELOG.md", () => {
  it("has a section for the version in package.json", () => {
    const changelog = readFileSync(resolve(ROOT_DIR, "CHANGELOG.md"), "utf8");
    const { version } = JSON.parse(readFileSync(resolve(ROOT_DIR, "package.json"), "utf8")) as {
      version: string;
    };

    expect(changelogSection(changelog, version)).not.toBe("");
  });
});
