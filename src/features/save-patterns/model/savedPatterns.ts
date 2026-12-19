/**
 * Saved patterns and recently viewed patterns, kept on this device in `localStorage` as lists of
 * slugs. Both languages share them; pages show each entry in their own language.
 *
 * Storage can be blocked, full or hand-edited, so every read and write is guarded: a list that
 * cannot be read starts empty, unknown slugs and duplicates are dropped, and when nothing can be
 * written the lists still work for the rest of the visit.
 */

export const FAVORITES_STORAGE_KEY = "ui-pattern-atlas:favorites";
export const RECENT_STORAGE_KEY = "ui-pattern-atlas:recent";
/** Recently viewed keeps this many patterns, newest first. */
export const RECENT_LIMIT = 12;

export interface SavedPatterns {
  /** Saved slugs, most recently saved first. */
  readonly favorites: readonly string[];
  /** Viewed slugs, most recently viewed first, without repeats. */
  readonly recent: readonly string[];
}

/** Reads a stored list, keeping only known slugs, each once, in stored order. */
export function parseSlugList(raw: string | null, isKnown: (slug: string) => boolean): string[] {
  if (raw === null) return [];
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];
  const slugs: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && isKnown(item) && !slugs.includes(item)) slugs.push(item);
  }
  return slugs;
}

/** Puts a slug first and drops its older place, keeping at most `limit` entries. */
export function moveToFront(slugs: readonly string[], slug: string, limit = Infinity): string[] {
  return [slug, ...slugs.filter((other) => other !== slug)].slice(0, limit);
}

function readList(key: string, isKnown: (slug: string) => boolean): string[] {
  try {
    return parseSlugList(window.localStorage.getItem(key), isKnown);
  } catch {
    // Storage is blocked (privacy settings, sandboxed frames); start with an empty list.
    return [];
  }
}

function writeList(key: string, slugs: readonly string[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(slugs));
  } catch {
    // Blocked or full: the list still applies for this visit.
  }
}

/**
 * The lists as one external store for `useSyncExternalStore`. Each change publishes a new
 * snapshot object, and another tab's change arrives through the `storage` event.
 */
export function createSavedPatternsStore(isKnown: (slug: string) => boolean) {
  const listeners = new Set<() => void>();
  let snapshot: SavedPatterns | undefined;

  function read(): SavedPatterns {
    return {
      favorites: readList(FAVORITES_STORAGE_KEY, isKnown),
      recent: readList(RECENT_STORAGE_KEY, isKnown),
    };
  }

  function current(): SavedPatterns {
    snapshot ??= read();
    return snapshot;
  }

  function publish(next: SavedPatterns) {
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function onStorage(event: StorageEvent) {
    if (
      event.key === null ||
      event.key === FAVORITES_STORAGE_KEY ||
      event.key === RECENT_STORAGE_KEY
    )
      publish(read());
  }

  return {
    getSnapshot: current,
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (listeners.size === 1) window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener("storage", onStorage);
      };
    },
    toggleFavorite(slug: string) {
      const { favorites, recent } = current();
      const next = favorites.includes(slug)
        ? favorites.filter((other) => other !== slug)
        : moveToFront(favorites, slug);
      writeList(FAVORITES_STORAGE_KEY, next);
      publish({ favorites: next, recent });
    },
    recordVisit(slug: string) {
      if (!isKnown(slug)) return;
      const { favorites, recent } = current();
      if (recent[0] === slug) return;
      const next = moveToFront(recent, slug, RECENT_LIMIT);
      writeList(RECENT_STORAGE_KEY, next);
      publish({ favorites, recent: next });
    },
    clearRecent() {
      writeList(RECENT_STORAGE_KEY, []);
      publish({ favorites: current().favorites, recent: [] });
    },
    /** Reads storage again, e.g. after something else changed it in this tab. */
    reload() {
      publish(read());
    },
  };
}

export type SavedPatternsStore = ReturnType<typeof createSavedPatternsStore>;
