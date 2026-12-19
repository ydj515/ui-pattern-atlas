import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createThumbnailMotionStore,
  THUMBNAIL_MOTION_ATTRIBUTE,
  THUMBNAIL_MOTION_STORAGE_KEY,
} from "@/features/thumbnail-motion/model/thumbnailMotion";

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe("thumbnail motion store", () => {
  it("plays by default and marks the root only while paused", () => {
    const root = document.createElement("div");
    const store = createThumbnailMotionStore(root);
    expect(store.getSnapshot()).toBe("playing");
    expect(root.hasAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe(false);
    store.toggle();
    expect(store.getSnapshot()).toBe("paused");
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");
    expect(window.localStorage.getItem(THUMBNAIL_MOTION_STORAGE_KEY)).toBe("paused");
    store.toggle();
    expect(root.hasAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe(false);
  });

  it("applies a stored pause as soon as the page loads", () => {
    window.localStorage.setItem(THUMBNAIL_MOTION_STORAGE_KEY, "paused");
    const root = document.createElement("div");
    expect(createThumbnailMotionStore(root).getSnapshot()).toBe("paused");
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");
  });

  it("treats anything else stored as playing", () => {
    window.localStorage.setItem(THUMBNAIL_MOTION_STORAGE_KEY, "stopped");
    expect(createThumbnailMotionStore(document.createElement("div")).getSnapshot()).toBe("playing");
  });

  it("follows another tab and tells listeners", () => {
    const root = document.createElement("div");
    const store = createThumbnailMotionStore(root);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    window.localStorage.setItem(THUMBNAIL_MOTION_STORAGE_KEY, "paused");
    window.dispatchEvent(new StorageEvent("storage", { key: THUMBNAIL_MOTION_STORAGE_KEY }));
    expect(store.getSnapshot()).toBe("paused");
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });

  it("still pauses for this visit when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    const root = document.createElement("div");
    const store = createThumbnailMotionStore(root);
    expect(store.getSnapshot()).toBe("playing");
    store.toggle();
    expect(store.getSnapshot()).toBe("paused");
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");
  });
});
