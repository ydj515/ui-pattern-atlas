import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";

import { describe, expect, it } from "vitest";

import { isPatternCategoryId } from "@/entities/pattern/model/category";

// Read the files from disk: unit tests run with `css: false`, so a `?raw` CSS import is empty.
const UI = import.meta.dirname;
const SHEETS_DIR = resolve(UI, "thumbnail-motion");
const CATALOG = resolve(UI, "../catalog");
const SRC = resolve(UI, "../../..");

const entry = readFileSync(resolve(UI, "thumbnail-motion.css"), "utf-8");
const sheets = new Map(
  readdirSync(SHEETS_DIR)
    .filter((file) => file.endsWith(".css"))
    .map((file) => [file.replace(/\.css$/, ""), readFileSync(join(SHEETS_DIR, file), "utf-8")]),
);

/** Files that are not one category's loops. */
const COMMON_SHEETS = new Set(["base", "shared", "comparisons"]);

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Category of each catalog folder, read from its entry file the way vite.config.ts does. */
function folderCategories(): Map<string, string> {
  const categories = new Map<string, string>();
  for (const folder of readdirSync(CATALOG)) {
    const dir = join(CATALOG, folder);
    if (!statSync(dir).isDirectory()) continue;
    for (const file of readdirSync(dir)) {
      if (!/^[a-z][A-Za-z]*\.tsx$/.test(file)) continue;
      const source = readFileSync(join(dir, file), "utf-8");
      const category = /^\s*category: "([^"]+)",$/m.exec(source)?.[1];
      if (category) categories.set(folder, category);
    }
  }
  return categories;
}

/**
 * Names a set of sources can put on an element: whole tokens, `thumb-` names passed alone as a
 * string (a helper's `motion` prop), and the fixed start of `${…}` template names.
 */
interface Vocabulary {
  readonly tokens: Set<string>;
  readonly props: Set<string>;
  readonly templatePrefixes: string[];
}

function vocabulary(sources: readonly string[]): Vocabulary {
  const tokens = new Set<string>();
  const props = new Set<string>();
  const templatePrefixes: string[] = [];
  for (const source of sources) {
    for (const [token] of source.matchAll(/[A-Za-z_][\w-]*/g)) tokens.add(token);
    for (const [, prop = ""] of source.matchAll(/["'`](thumb-[\w-]+)["'`]/g)) props.add(prop);
    for (const [, prefix = ""] of source.matchAll(/([A-Za-z_][\w-]*)\$\{/g)) {
      templatePrefixes.push(prefix);
    }
  }
  return { tokens, props, templatePrefixes };
}

/**
 * Whether the sources can produce this class or keyframes name: as a whole token; from a name
 * passed alone as a prop that a helper completes with an index (`${motion}${index}`) or a
 * suffix (`${motion}-from`); or from a template. A class written out in a className list counts
 * only as itself, so `thumb-x-typo` does not pass because `thumb-x` is used. This is a
 * heuristic: a template prefix such as `thumb-sequence-` accepts any ending.
 */
function canProduce({ tokens, props, templatePrefixes }: Vocabulary, name: string): boolean {
  if (tokens.has(name)) return true;
  const stem = name.replace(/\d+$/, "");
  if (stem !== name && props.has(stem)) return true;
  for (let cut = name.lastIndexOf("-"); cut > 7; cut = name.lastIndexOf("-", cut - 1)) {
    if (props.has(name.slice(0, cut))) return true;
  }
  return templatePrefixes.some((prefix) => prefix.length > 6 && name.startsWith(prefix));
}

/** Class names in selectors and the names of @keyframes, ignoring comments. */
function definedNames(css: string): { classes: Set<string>; keyframes: Set<string> } {
  const code = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const classes = new Set<string>();
  const keyframes = new Set<string>();
  for (const [, header = ""] of code.matchAll(/([^{};]+)\{/g)) {
    const name = /@keyframes\s+([\w-]+)/.exec(header)?.[1];
    if (name) keyframes.add(name);
    else if (!header.trim().startsWith("@")) {
      for (const [, className = ""] of header.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) {
        classes.add(className);
      }
    }
  }
  return { classes, keyframes };
}

/** Keyframes the sheet's own rules start, which count as used when those rules are. */
function animationNames(css: string): Set<string> {
  const names = new Set<string>();
  for (const [, value = ""] of css.matchAll(/animation(?:-name)?:\s*([^;]+);/g)) {
    for (const name of value.split(/[\s,]+/)) names.add(name);
  }
  return names;
}

describe("thumbnail motion", () => {
  it("imports every file in thumbnail-motion/, base rules first", () => {
    const imports = [...entry.matchAll(/@import "\.\/thumbnail-motion\/([\w-]+)\.css";/g)].map(
      (match) => match[1],
    );
    expect(imports[0]).toBe("base");
    expect([...imports].sort()).toEqual([...sheets.keys()].sort());
  });

  it("names each file after a pattern category, apart from the common ones", () => {
    const unknown = [...sheets.keys()].filter(
      (name) => !COMMON_SHEETS.has(name) && !isPatternCategoryId(name),
    );
    expect(unknown).toEqual([]);
  });

  it("defines every keyframes name once, so no thumbnail overrides another", () => {
    const names = [...sheets.values()].flatMap((css) =>
      [...css.matchAll(/@keyframes ([\w-]+) \{/g)].map((match) => match[1]),
    );
    expect(names.length).toBeGreaterThan(0);
    const repeated = names.filter((name, index) => names.indexOf(name) !== index);
    expect(repeated).toEqual([]);
  });

  it("keeps each loop in the file of a category whose thumbnails use it", () => {
    const categories = folderCategories();
    const files = sourceFiles(SRC);
    const text = new Map(files.map((file) => [file, readFileSync(file, "utf-8")]));
    // Helpers at the catalog root (ThumbnailSequence, SpacingThumb) count for the folders that
    // import them.
    const helpers = files.filter((file) => relative(CATALOG, file) === basename(file));
    const sourcesOf = (category: string) => {
      const own = files.filter((file) => {
        const [folder = ""] = relative(CATALOG, file).split(sep);
        return categories.get(folder) === category;
      });
      const used = helpers.filter((helper) => {
        const module = `/catalog/${basename(helper).replace(/\.tsx?$/, "")}"`;
        return own.some((file) => text.get(file)!.includes(module));
      });
      return [...own, ...used].map((file) => text.get(file)!);
    };
    const everywhere = vocabulary([...text.values()]);

    const misplaced: string[] = [];
    for (const [sheet, css] of sheets) {
      const words = COMMON_SHEETS.has(sheet) ? everywhere : vocabulary(sourcesOf(sheet));
      const started = animationNames(css);
      const { classes, keyframes } = definedNames(css);
      for (const name of classes) {
        if (!canProduce(words, name)) misplaced.push(`${sheet}.css: .${name}`);
      }
      for (const name of keyframes) {
        if (!started.has(name) && !canProduce(words, name)) {
          misplaced.push(`${sheet}.css: @keyframes ${name}`);
        }
      }
    }
    expect(misplaced).toEqual([]);
  });
});
