import { afterEach, describe, expect, it, vi } from "vitest";

import {
  COMPARE_STORAGE_KEY,
  compareHref,
  createCompareSelectionStore,
  isComparePath,
  parseSelection,
  selectionChanged,
} from "@/features/compare-patterns/model/compareSelection";

const KNOWN = new Set(["tabs", "toast", "drawer", "modal-dialog"]);
const isKnown = (slug: string) => KNOWN.has(slug);

afterEach(() => {
  vi.restoreAllMocks();
  window.sessionStorage.clear();
});

describe("parseSelection", () => {
  it("keeps known patterns once, in order, up to three", () => {
    const parsed = parseSelection(" toast, gone,toast,tabs,,drawer,modal-dialog", isKnown);
    expect(parsed).toEqual({
      slugs: ["toast", "tabs", "drawer"],
      unknown: 1,
      duplicates: 1,
      overflow: 1,
    });
    expect(selectionChanged(parsed)).toBe(true);
  });

  it("reads an empty or missing value as nothing picked", () => {
    for (const value of [null, undefined, "", ","]) {
      const parsed = parseSelection(value, isKnown);
      expect(parsed.slugs).toEqual([]);
      expect(selectionChanged(parsed)).toBe(false);
    }
  });
});

describe("isComparePath", () => {
  it("knows the comparison page with or without a trailing slash", () => {
    expect(isComparePath("/side-by-side")).toBe(true);
    expect(isComparePath("/side-by-side/")).toBe(true);
    expect(isComparePath("/side-by-side-guide")).toBe(false);
    expect(isComparePath("/")).toBe(false);
  });
});

describe("compareHref", () => {
  it("keeps the commas readable", () => {
    expect(compareHref(["toast", "tabs"])).toBe("/side-by-side?patterns=toast,tabs");
    expect(compareHref([])).toBe("/side-by-side");
  });
});

describe("compare selection store", () => {
  it("adds at the end, removes on a second toggle, and refuses a fourth", () => {
    const store = createCompareSelectionStore(isKnown);
    expect(store.toggle("toast")).toBe(true);
    expect(store.toggle("tabs")).toBe(true);
    expect(store.toggle("drawer")).toBe(true);
    expect(store.toggle("modal-dialog")).toBe(false);
    expect(store.toggle("unknown")).toBe(false);
    expect(store.getSnapshot()).toEqual(["toast", "tabs", "drawer"]);
    store.toggle("tabs");
    expect(store.getSnapshot()).toEqual(["toast", "drawer"]);
    // This tab remembers the picks across page loads.
    expect(createCompareSelectionStore(isKnown).getSnapshot()).toEqual(["toast", "drawer"]);
    store.clear();
    expect(window.sessionStorage.getItem(COMPARE_STORAGE_KEY)).toBe("[]");
  });

  it("takes the picks of an address, cleaned, and tells listeners only on a change", () => {
    const store = createCompareSelectionStore(isKnown);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.replace(["drawer", "nope", "drawer", "toast"]);
    expect(store.getSnapshot()).toEqual(["drawer", "toast"]);
    const picked = store.getSnapshot();
    store.replace(["drawer", "toast"]);
    expect(store.getSnapshot()).toBe(picked);
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
  });

  it("ignores damaged storage and works without it", () => {
    window.sessionStorage.setItem(COMPARE_STORAGE_KEY, '{"toast":1}');
    expect(createCompareSelectionStore(isKnown).getSnapshot()).toEqual([]);
    window.sessionStorage.setItem(COMPARE_STORAGE_KEY, '["gone","toast",3]');
    expect(createCompareSelectionStore(isKnown).getSnapshot()).toEqual(["toast"]);

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    const store = createCompareSelectionStore(isKnown);
    expect(store.getSnapshot()).toEqual([]);
    store.toggle("drawer");
    expect(store.getSnapshot()).toEqual(["drawer"]);
  });
});
