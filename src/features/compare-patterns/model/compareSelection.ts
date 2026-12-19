/**
 * The patterns someone picked to compare side by side. The comparison page keeps its picks in
 * the address (`/side-by-side?patterns=a,b,c`), so a shared or reopened link shows the same
 * patterns in the same order; this tab also remembers the picks (`sessionStorage`) while the
 * reader browses for more.
 */

export const COMPARE_PATH = "/side-by-side";

/** True on the comparison page, which the router also opens with a trailing slash. */
export function isComparePath(pathname: string): boolean {
  return pathname.replace(/\/+$/, "") === COMPARE_PATH;
}
export const COMPARE_PARAM = "patterns";
export const COMPARE_STORAGE_KEY = "ui-pattern-atlas:compare";
/** Three columns still fit side by side on a laptop. */
export const COMPARE_LIMIT = 3;
export const COMPARE_MINIMUM = 2;

export interface ParsedSelection {
  /** Known patterns, each once, in the order given, at most `COMPARE_LIMIT`. */
  readonly slugs: readonly string[];
  /** How many entries named no pattern. */
  readonly unknown: number;
  /** How many entries repeated a pattern already picked. */
  readonly duplicates: number;
  /** How many known patterns were left out past the limit. */
  readonly overflow: number;
}

/** Reads a comma-separated list of slugs, as the address or storage holds it. */
export function parseSelection(
  value: string | null | undefined,
  isKnown: (slug: string) => boolean,
): ParsedSelection {
  const slugs: string[] = [];
  let unknown = 0;
  let duplicates = 0;
  let overflow = 0;
  for (const part of (value ?? "").split(",")) {
    const slug = part.trim();
    if (slug === "") continue;
    if (!isKnown(slug)) unknown += 1;
    else if (slugs.includes(slug)) duplicates += 1;
    else if (slugs.length >= COMPARE_LIMIT) overflow += 1;
    else slugs.push(slug);
  }
  return { slugs, unknown, duplicates, overflow };
}

/** True when the address had to be cleaned up to show the picks. */
export function selectionChanged(parsed: ParsedSelection): boolean {
  return parsed.unknown + parsed.duplicates + parsed.overflow > 0;
}

/** The comparison page for these picks; commas stay readable in the address. */
export function compareHref(slugs: readonly string[]): string {
  return slugs.length === 0 ? COMPARE_PATH : `${COMPARE_PATH}?${compareSearch(slugs)}`;
}

export function compareSearch(slugs: readonly string[]): string {
  return slugs.length === 0 ? "" : `${COMPARE_PARAM}=${slugs.join(",")}`;
}

function readStored(isKnown: (slug: string) => boolean): readonly string[] {
  try {
    const value: unknown = JSON.parse(window.sessionStorage.getItem(COMPARE_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    const text = value.filter((slug): slug is string => typeof slug === "string").join(",");
    return parseSelection(text, isKnown).slugs;
  } catch {
    // Unreadable or blocked storage: start with nothing picked.
    return [];
  }
}

function writeStored(slugs: readonly string[]): void {
  try {
    window.sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    // Blocked or full: the picks still apply until the page reloads.
  }
}

/** The picks as an external store for `useSyncExternalStore`; each change is a new array. */
export function createCompareSelectionStore(isKnown: (slug: string) => boolean) {
  const listeners = new Set<() => void>();
  let snapshot: readonly string[] | undefined;

  function current(): readonly string[] {
    snapshot ??= readStored(isKnown);
    return snapshot;
  }

  function publish(next: readonly string[]) {
    const before = current();
    if (next.length === before.length && next.every((slug, index) => slug === before[index]))
      return;
    snapshot = next;
    writeStored(next);
    for (const listener of listeners) listener();
  }

  return {
    getSnapshot: current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    /**
     * Adds a pattern at the end, or removes it when already picked. Returns `false` when the
     * pattern was not picked and there is no room for it.
     */
    toggle(slug: string): boolean {
      const picks = current();
      if (picks.includes(slug)) {
        publish(picks.filter((other) => other !== slug));
        return true;
      }
      if (!isKnown(slug) || picks.length >= COMPARE_LIMIT) return false;
      publish([...picks, slug]);
      return true;
    },
    remove(slug: string) {
      publish(current().filter((other) => other !== slug));
    },
    clear() {
      publish([]);
    },
    /** Takes the picks of a comparison page that was opened from an address. */
    replace(slugs: readonly string[]) {
      publish(parseSelection(slugs.join(","), isKnown).slugs);
    },
    /** Reads storage again, e.g. after something else changed it in this tab. */
    reload() {
      snapshot = undefined;
      for (const listener of listeners) listener();
    },
  };
}

export type CompareSelectionStore = ReturnType<typeof createCompareSelectionStore>;
