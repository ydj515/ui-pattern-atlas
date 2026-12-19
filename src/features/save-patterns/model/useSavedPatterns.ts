import { useSyncExternalStore } from "react";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import {
  createSavedPatternsStore,
  type SavedPatterns,
} from "@/features/save-patterns/model/savedPatterns";

const EMPTY: SavedPatterns = { favorites: [], recent: [] };

/** One store for the whole app, so every card and page shows the same saved state. */
export const savedPatternsStore = createSavedPatternsStore(
  (slug) => findPatternBySlug(slug) !== undefined,
);

/** Saved and recently viewed slugs on this device, with the actions that change them. */
export function useSavedPatterns() {
  const saved = useSyncExternalStore(
    savedPatternsStore.subscribe,
    savedPatternsStore.getSnapshot,
    () => EMPTY,
  );
  return {
    ...saved,
    isFavorite: (slug: string) => saved.favorites.includes(slug),
    toggleFavorite: savedPatternsStore.toggleFavorite,
    recordVisit: savedPatternsStore.recordVisit,
    clearRecent: savedPatternsStore.clearRecent,
  };
}
