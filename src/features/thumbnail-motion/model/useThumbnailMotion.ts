import { useSyncExternalStore } from "react";

import {
  createThumbnailMotionStore,
  type ThumbnailMotion,
} from "@/features/thumbnail-motion/model/thumbnailMotion";

/** One setting for the app. Creating it applies the stored choice before anything renders. */
export const thumbnailMotionStore = createThumbnailMotionStore();

const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(listener: () => void) {
  const query = window.matchMedia?.(REDUCE_MOTION);
  query?.addEventListener?.("change", listener);
  return () => query?.removeEventListener?.("change", listener);
}

/** True while the device asks for reduced motion; thumbnails then hold still regardless. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia?.(REDUCE_MOTION).matches ?? false,
    () => false,
  );
}

export function useThumbnailMotion(): {
  readonly motion: ThumbnailMotion;
  readonly reducedMotion: boolean;
  readonly toggle: () => void;
} {
  const motion = useSyncExternalStore(
    thumbnailMotionStore.subscribe,
    thumbnailMotionStore.getSnapshot,
    () => "playing" as const,
  );
  return { motion, reducedMotion: useReducedMotion(), toggle: () => thumbnailMotionStore.toggle() };
}
