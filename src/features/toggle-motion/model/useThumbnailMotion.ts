import { useEffect, useState } from "react";

const STORAGE_KEY = "ui-pattern-atlas.thumb-motion";

function readInitialPaused(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "paused";
  } catch {
    return false;
  }
}

export interface ThumbnailMotionState {
  readonly paused: boolean;
  readonly toggle: () => void;
}

/**
 * Site-wide toggle that pauses or resumes looping catalog thumbnails (WCAG 2.2.2).
 * Syncs `<html data-thumb-motion="paused">` so CSS stops all loops on their representative
 * base frame.
 */
export function useThumbnailMotion(): ThumbnailMotionState {
  const [paused, setPaused] = useState<boolean>(readInitialPaused);

  useEffect(() => {
    document.documentElement.dataset.thumbMotion = paused ? "paused" : "playing";
  }, [paused]);

  function toggle() {
    setPaused((current) => {
      const next = !current;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "paused" : "playing");
      } catch {
        // Ignore storage restrictions in private browsing modes.
      }
      return next;
    });
  }

  return { paused, toggle };
}
