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
 * allowed) and runs to the next `## ` heading.
 */
export function changelogSection(changelog: string, version: string): string {
  const wanted = version.replace(/^v/, "");
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex((line) => headingVersion(line) === wanted);
  if (start === -1) {
    throw new Error(`CHANGELOG.md has no "## ${wanted}" section`);
  }

  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  const body = (end === -1 ? rest : rest.slice(0, end)).join("\n").trim();
  if (body === "") {
    throw new Error(`CHANGELOG.md section "## ${wanted}" is empty`);
  }
  return body;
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
