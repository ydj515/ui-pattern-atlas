import { useEffect, useSyncExternalStore } from "react";

import type { GuideLoader, PatternGuide } from "@/entities/pattern/model/pattern";

type GuideState =
  | { readonly status: "ready"; readonly guide: PatternGuide }
  | { readonly status: "loading" | "failed"; readonly guide?: never };

/**
 * One load per entry for the whole page, shared by every component that shows its guidance (the
 * comparison page shows three sections of each pattern's guide). A retry from any of them
 * updates all of them, and pages seen before render the guidance right away.
 */
const guides = new Map<GuideLoader, GuideState>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function settle(load: GuideLoader, state: GuideState) {
  guides.set(load, state);
  for (const listener of listeners) listener();
}

function start(load: GuideLoader) {
  if (guides.get(load)?.status === "loading") return;
  settle(load, { status: "loading" });
  load().then(
    (guide) => settle(load, { status: "ready", guide }),
    () => settle(load, { status: "failed" }),
  );
}

const LOADING: GuideState = { status: "loading" };

/** Loads an entry's guidance once per page; pages seen before render it right away. */
export function usePatternGuide(load: GuideLoader): GuideState & { readonly retry: () => void } {
  const state = useSyncExternalStore(
    subscribe,
    () => guides.get(load) ?? LOADING,
    () => LOADING,
  );

  // Opening an entry loads its guidance, and tries again if an earlier visit failed.
  useEffect(() => {
    const current = guides.get(load);
    if (current === undefined || current.status === "failed") start(load);
  }, [load]);

  return { ...state, retry: () => start(load) };
}
