/**
 * Whether catalog thumbnails loop or hold still. The choice lives on this device
 * (`localStorage`) and on the root element (`data-thumbnail-motion`), where
 * `thumbnail-motion.css` stops every loop on its representative frame, so a thumbnail that
 * mounts later (scrolled into view, a new search) is paused too.
 */

export type ThumbnailMotion = "playing" | "paused";

export const THUMBNAIL_MOTION_STORAGE_KEY = "ui-pattern-atlas:thumbnail-motion";
export const THUMBNAIL_MOTION_ATTRIBUTE = "data-thumbnail-motion";

function readStored(): ThumbnailMotion {
  try {
    return window.localStorage.getItem(THUMBNAIL_MOTION_STORAGE_KEY) === "paused"
      ? "paused"
      : "playing";
  } catch {
    // Blocked storage: thumbnails play until the reader pauses them.
    return "playing";
  }
}

function writeStored(motion: ThumbnailMotion) {
  try {
    window.localStorage.setItem(THUMBNAIL_MOTION_STORAGE_KEY, motion);
  } catch {
    // Blocked or full: the choice still applies until the page reloads.
  }
}

/** The setting as an external store; it applies itself to `root` as soon as it is created. */
export function createThumbnailMotionStore(root: HTMLElement = document.documentElement) {
  const listeners = new Set<() => void>();
  let motion = readStored();

  function apply(next: ThumbnailMotion) {
    motion = next;
    if (next === "paused") root.setAttribute(THUMBNAIL_MOTION_ATTRIBUTE, "paused");
    else root.removeAttribute(THUMBNAIL_MOTION_ATTRIBUTE);
    for (const listener of listeners) listener();
  }

  apply(motion);
  // Another tab changed the setting.
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === THUMBNAIL_MOTION_STORAGE_KEY) apply(readStored());
  });

  function set(next: ThumbnailMotion) {
    writeStored(next);
    apply(next);
  }

  return {
    getSnapshot: () => motion,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    set,
    toggle() {
      set(motion === "paused" ? "playing" : "paused");
    },
    /** Reads storage again, e.g. after a test changed it. */
    reload() {
      apply(readStored());
    },
  };
}

export type ThumbnailMotionStore = ReturnType<typeof createThumbnailMotionStore>;
