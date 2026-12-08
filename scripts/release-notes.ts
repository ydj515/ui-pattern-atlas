/**
 * Prints the release notes for a version tag: that version's section of `CHANGELOG.md`.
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
  const headings = sectionHeadings(lines);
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

/** Indexes of the `## ` lines outside fenced code blocks. */
function sectionHeadings(lines: readonly string[]): number[] {
  const headings: number[] = [];
  let fence: string | undefined;
  lines.forEach((line, index) => {
    const [, marker, info = ""] = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line) ?? [];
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
    } else if (marker && !(marker[0] === "`" && info.includes("`"))) {
      // A backtick fence's info string cannot contain a backtick: "```a```" is inline code.
      fence = marker;
    } else if (line.startsWith("## ")) {
      headings.push(index);
    }
  });
  return headings;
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
  process.stdout.write(`${changelogSection(changelog, tag)}\n`);
}

// Run only as a command, not when a test imports changelogSection.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main(process.argv[2]);
}
