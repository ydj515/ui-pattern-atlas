import { useSyncExternalStore } from "react";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import {
  COMPARE_LIMIT,
  createCompareSelectionStore,
} from "@/features/compare-patterns/model/compareSelection";

const EMPTY: readonly string[] = [];

/** One selection for the whole app, so every card, page and the tray agree. */
export const compareSelectionStore = createCompareSelectionStore(
  (slug) => findPatternBySlug(slug) !== undefined,
);

/** The patterns picked for comparison, in order, with the actions that change them. */
export function useCompareSelection() {
  const selection = useSyncExternalStore(
    compareSelectionStore.subscribe,
    compareSelectionStore.getSnapshot,
    () => EMPTY,
  );
  return {
    selection,
    isSelected: (slug: string) => selection.includes(slug),
    isFull: selection.length >= COMPARE_LIMIT,
    toggle: compareSelectionStore.toggle,
    remove: compareSelectionStore.remove,
    clear: compareSelectionStore.clear,
    replace: compareSelectionStore.replace,
  };
}
