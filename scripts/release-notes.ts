/**
 * Prints the release notes for a version tag: that version's section of `CHANGELOG.md`, with
 * wrapped lines joined and profile links turned into mentions.
 * The release workflow (`.github/workflows/release.yml`) publishes the output as the GitHub
 * release notes. Fails when the tag does not match `package.json#version` or the section is
 * missing or empty.
 *
 *   node scripts/release-notes.ts v1.1.0
 */
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

/**
 * A section starts at its `## <version>` heading (a leading `v` and a ` - <date>` suffix are
 * allowed) and runs to the next `## ` heading. Lines inside fenced code blocks are not headings.
 */
export function changelogSection(changelog: string, version: string): string {
  const wanted = version.replace(/^v/, "");
  const lines = changelog.split(/\r?\n/);
  const headings: number[] = [];
  eachLine(lines, (line, index, inCode) => {
    if (!inCode && line.startsWith("## ")) headings.push(index);
  });
  const at = headings.findIndex((index) => headingVersion(lines[index] ?? "") === wanted);
  if (at === -1) {
    throw new Error(`CHANGELOG.md has no "## ${wanted}" section`);
  }

  const start = headings[at]! + 1;
  const end = headings[at + 1] ?? lines.length;
  const body = lines.slice(start, end).join("\n").trim();
  if (body === "") {
    throw new Error(`CHANGELOG.md section "## ${wanted}" is empty`);
  }
  return body;
}

/**
 * Joins the lines of each paragraph and list item into one line. `CHANGELOG.md` wraps prose at
 * 100 columns, but GitHub release notes show every line break as a break. Fenced and indented
 * code blocks, headings, heading underlines and thematic breaks, tables, HTML, link reference
 * definitions and hard breaks (two trailing spaces or a backslash) stay as they are. When in
 * doubt a line is left alone: a kept break shows as a break, but a wrong join breaks the markup.
 */
export function unwrapSoftBreaks(markdown: string): string {
  const out: string[] = [];
  let joinable = false;
  let previousBlank = true;
  let indentedCode = false;
  eachLine(markdown.split(/\r?\n/), (line, _index, inFence) => {
    const text = line.trim();
    const blank = text === "";
    if (!inFence && !blank) {
      // Indented code cannot interrupt a paragraph, so it starts only after a blank line, and it
      // runs while its lines stay indented (blank lines included).
      const indented = /^( {4}|\t)/.test(line);
      indentedCode = indented && (indentedCode || previousBlank);
    }
    previousBlank = blank;

    const inCode = inFence || indentedCode;
    if (!inCode && joinable && !blank && !startsBlock(text)) {
      out[out.length - 1] += ` ${text}`;
    } else {
      out.push(line);
    }
    joinable = !inCode && !blank && !STANDS_ALONE.test(text) && !/( {2}|\\)$/.test(line);
  });
  return out.join("\n");
}

/**
 * Turns links to a GitHub profile written as `[@user](https://github.com/user)` into plain
 * `@user` mentions. `CHANGELOG.md` links people so the file shows a link, but GitHub only lists a
 * release's Contributors for bare mentions. Code blocks and inline code are left alone, as is a
 * link whose text is not the user it points to.
 */
export function mentionUsers(markdown: string): string {
  const lines = markdown.split("\n");
  eachLine(lines, (line, index, inCode) => {
    if (inCode) return;
    lines[index] = line
      .split(/(`+[^`]*`+)/)
      .map((part, at) => (at % 2 === 1 ? part : part.replace(PROFILE_LINK, mention)))
      .join("");
  });
  return lines.join("\n");
}

const PROFILE_LINK = /\[@([A-Za-z0-9-]+)\]\(https:\/\/github\.com\/([A-Za-z0-9-]+)\/?\)/g;

function mention(link: string, text: string, user: string): string {
  return text.toLowerCase() === user.toLowerCase() ? `@${text}` : link;
}

/**
 * Lines that are a block by themselves: headings, Setext underlines and thematic breaks, table
 * rows, HTML and link reference definitions. Nothing joins onto them and they join onto nothing.
 */
const STANDS_ALONE = /^(#{1,6}(\s|$)|(?:[-*_=]\s*){3,}$|\||<|\[[^\]]+\]:)/;

/** Whether a line starts a block of its own instead of continuing the paragraph above it. */
function startsBlock(text: string): boolean {
  return STANDS_ALONE.test(text) || /^([-*+]\s|\d+[.)]\s|>)/.test(text);
}

const FENCE = /^ {0,3}(`{3,}|~{3,})(.*)$/;

/** Calls `visit` for every line, saying whether it is part of a fenced code block. */
function eachLine(
  lines: readonly string[],
  visit: (line: string, index: number, inCode: boolean) => void,
): void {
  let fence: string | undefined;
  lines.forEach((line, index) => {
    const [, marker, info = ""] = FENCE.exec(line) ?? [];
    if (fence) {
      // A fence closes on a line of the same character, at least as long, with nothing after it.
      if (
        marker !== undefined &&
        marker[0] === fence[0] &&
        marker.length >= fence.length &&
        line.trim() === marker
      ) {
        fence = undefined;
      }
      visit(line, index, true);
    } else if (marker && !(marker[0] === "`" && info.includes("`"))) {
      // A backtick fence's info string cannot contain a backtick: "```a```" is inline code.
      fence = marker;
      visit(line, index, true);
    } else {
      visit(line, index, false);
    }
  });
}

function headingVersion(line: string): string | undefined {
  return /^## v?(\d+\.\d+\.\d+\S*)(?:\s|$)/.exec(line)?.[1];
}

async function main(tag: string | undefined): Promise<void> {
  if (!tag) {
    throw new Error("Usage: node scripts/release-notes.ts <tag>, e.g. v1.1.0");
  }

  const root = new URL("..", import.meta.url);
  const pkg = JSON.parse(await readFile(new URL("package.json", root), "utf8")) as {
    version: string;
  };
  if (tag !== `v${pkg.version}`) {
    throw new Error(`Tag ${tag} does not match package.json version ${pkg.version}`);
  }

  const changelog = await readFile(new URL("CHANGELOG.md", root), "utf8");
  const notes = mentionUsers(unwrapSoftBreaks(changelogSection(changelog, tag)));
  process.stdout.write(`${notes}\n`);
}

// Run only as a command, not when a test imports changelogSection.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv[2]);
}
