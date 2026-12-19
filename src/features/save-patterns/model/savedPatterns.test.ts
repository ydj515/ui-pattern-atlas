import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createSavedPatternsStore,
  FAVORITES_STORAGE_KEY,
  moveToFront,
  parseSlugList,
  RECENT_LIMIT,
  RECENT_STORAGE_KEY,
} from "@/features/save-patterns/model/savedPatterns";

const KNOWN = new Set([
  "tabs",
  "toast",
  "modal-dialog",
  ...Array.from({ length: 20 }, (_, i) => `p${i}`),
]);
const isKnown = (slug: string) => KNOWN.has(slug);

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("parseSlugList", () => {
  it("starts empty when nothing or something unreadable is stored", () => {
    expect(parseSlugList(null, isKnown)).toEqual([]);
    expect(parseSlugList("not json", isKnown)).toEqual([]);
    expect(parseSlugList('{"tabs":true}', isKnown)).toEqual([]);
  });

  it("keeps known slugs once, in stored order", () => {
    expect(parseSlugList('["toast","gone",3,null,"tabs","toast"]', isKnown)).toEqual([
      "toast",
      "tabs",
    ]);
  });
});

describe("moveToFront", () => {
  it("puts a slug first without repeating it and trims to the limit", () => {
    expect(moveToFront(["a", "b", "c"], "c")).toEqual(["c", "a", "b"]);
    expect(moveToFront(["a", "b", "c"], "d", 3)).toEqual(["d", "a", "b"]);
  });
});

describe("saved patterns store", () => {
  it("saves and removes a favorite, newest first, and keeps it in storage", () => {
    const store = createSavedPatternsStore(isKnown);
    store.toggleFavorite("tabs");
    store.toggleFavorite("toast");
    expect(store.getSnapshot().favorites).toEqual(["toast", "tabs"]);
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "")).toEqual([
      "toast",
      "tabs",
    ]);
    store.toggleFavorite("tabs");
    expect(store.getSnapshot().favorites).toEqual(["toast"]);
    // A fresh page load reads the same list back.
    expect(createSavedPatternsStore(isKnown).getSnapshot().favorites).toEqual(["toast"]);
  });

  it("lists recently viewed patterns newest first, once each, up to the limit", () => {
    const store = createSavedPatternsStore(isKnown);
    store.recordVisit("tabs");
    store.recordVisit("toast");
    store.recordVisit("tabs");
    store.recordVisit("unknown");
    expect(store.getSnapshot().recent).toEqual(["tabs", "toast"]);
    for (let i = 0; i < 20; i += 1) store.recordVisit(`p${i}`);
    expect(store.getSnapshot().recent).toHaveLength(RECENT_LIMIT);
    expect(store.getSnapshot().recent[0]).toBe("p19");
    store.clearRecent();
    expect(store.getSnapshot().recent).toEqual([]);
    expect(window.localStorage.getItem(RECENT_STORAGE_KEY)).toBe("[]");
  });

  it("publishes a new snapshot only when something changes", () => {
    const store = createSavedPatternsStore(isKnown);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.recordVisit("tabs");
    const after = store.getSnapshot();
    store.recordVisit("tabs");
    expect(store.getSnapshot()).toBe(after);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("drops damaged and unknown stored values", () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, "{broken");
    window.localStorage.setItem(RECENT_STORAGE_KEY, '["gone","toast"]');
    const store = createSavedPatternsStore(isKnown);
    expect(store.getSnapshot()).toEqual({ favorites: [], recent: ["toast"] });
    store.toggleFavorite("tabs");
    expect(store.getSnapshot().favorites).toEqual(["tabs"]);
  });

  it("keeps working for the visit when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    const store = createSavedPatternsStore(isKnown);
    expect(store.getSnapshot()).toEqual({ favorites: [], recent: [] });
    store.toggleFavorite("tabs");
    store.recordVisit("toast");
    expect(store.getSnapshot()).toEqual({ favorites: ["tabs"], recent: ["toast"] });
  });

  it("keeps another tab's change made while nothing was listening", () => {
    const store = createSavedPatternsStore(isKnown);
    const unsubscribe = store.subscribe(() => {});
    store.toggleFavorite("tabs");
    unsubscribe();
    // Another tab saves a pattern while this one shows a page without saved patterns.
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '["toast","tabs"]');
    const listener = vi.fn();
    const resubscribe = store.subscribe(listener);
    expect(store.getSnapshot().favorites).toEqual(["toast", "tabs"]);
    // The next change starts from the stored list, so the other tab's favorite stays.
    store.toggleFavorite("modal-dialog");
    expect(store.getSnapshot().favorites).toEqual(["modal-dialog", "toast", "tabs"]);
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "")).toEqual([
      "modal-dialog",
      "toast",
      "tabs",
    ]);
    resubscribe();
  });

  it("starts each change from what is stored now", () => {
    const store = createSavedPatternsStore(isKnown);
    store.recordVisit("tabs");
    window.localStorage.setItem(RECENT_STORAGE_KEY, '["toast","tabs"]');
    store.recordVisit("modal-dialog");
    expect(store.getSnapshot().recent).toEqual(["modal-dialog", "toast", "tabs"]);
  });

  it("follows a change made in another tab", () => {
    const store = createSavedPatternsStore(isKnown);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '["modal-dialog"]');
    window.dispatchEvent(new StorageEvent("storage", { key: FAVORITES_STORAGE_KEY }));
    expect(store.getSnapshot().favorites).toEqual(["modal-dialog"]);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });
});
