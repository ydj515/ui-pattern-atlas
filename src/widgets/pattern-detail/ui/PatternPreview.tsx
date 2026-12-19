import { createElement, useEffect, useState, type ComponentType } from "react";

import type { PreviewLoader } from "@/entities/pattern/model/pattern";
import { useMessages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";

import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";

export type PatternPreviewProps = (
  | { readonly Preview: ComponentType; readonly loadPreview?: never }
  | { readonly loadPreview: PreviewLoader; readonly Preview?: never }
) & {
  /**
   * Set when the page shows its own reset button (see `ResetDemoButton`): changing it remounts
   * the demo, and the stage leaves out its built-in button.
   */
  readonly resetKey?: number;
  /** `frame` fills the window, for the demo opened on its own in a viewport-sized frame. */
  readonly stage?: "standard" | "frame";
};

type PreviewState =
  | { readonly status: "loading" }
  | { readonly status: "loaded"; readonly Component: ComponentType }
  | { readonly status: "failed" };

/**
 * Loads the demo on demand. `retry` runs the loader again after a failure, and `attempts`
 * counts the failed tries, so the stage can suggest a page reload once retrying has not helped:
 * some browsers keep a failed module request until the page reloads.
 */
function usePreviewComponent(
  Preview: ComponentType | undefined,
  loadPreview: PreviewLoader | undefined,
): { readonly state: PreviewState; readonly failures: number; readonly retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    loadPreview: PreviewLoader;
    attempt: number;
    state: PreviewState;
    failures: number;
  } | null>(null);

  useEffect(() => {
    if (!loadPreview) return;
    let cancelled = false;
    loadPreview().then(
      (Component) => {
        if (!cancelled)
          setResult({ loadPreview, attempt, state: { status: "loaded", Component }, failures: 0 });
      },
      () => {
        if (cancelled) return;
        setResult((previous) => ({
          loadPreview,
          attempt,
          state: { status: "failed" },
          failures: previous?.loadPreview === loadPreview ? previous.failures + 1 : 1,
        }));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [loadPreview, attempt]);

  const retry = () => setAttempt((count) => count + 1);
  if (Preview) return { state: { status: "loaded", Component: Preview }, failures: 0, retry };
  const sameDemo = result?.loadPreview === loadPreview ? result : null;
  return {
    state: sameDemo?.attempt === attempt ? sameDemo.state : { status: "loading" },
    failures: sameDemo?.failures ?? 0,
    retry,
  };
}

/** The message shown in place of a demo that could not be loaded. */
function PreviewFailure({
  failures,
  onRetry,
}: {
  readonly failures: number;
  readonly onRetry: () => void;
}) {
  const messages = useMessages();
  const retried = failures > 1;
  return (
    <div role="alert" className="grid justify-items-center gap-3 text-center">
      <p className="text-body text-canvas-ink">{messages.detail.previewFailed}</p>
      {retried ? (
        <p className="text-caption text-canvas-muted">{messages.detail.previewReloadHint}</p>
      ) : null}
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="quietOnCanvas" onClick={onRetry}>
          {messages.detail.retry}
        </Button>
        {retried ? (
          <Button variant="quietOnCanvas" onClick={() => window.location.reload()}>
            {messages.detail.reloadPage}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/** "Start over" for a demo stage, for pages that place it outside the stage. */
export function ResetDemoButton({ onReset }: { readonly onReset: () => void }) {
  const messages = useMessages();
  return (
    <Button onClick={onReset}>
      {/* A circular arrow: a 315° arc ending at the top right, with its head at the end. */}
      <svg
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4"
      >
        <path d="M16.25 10a6.25 6.25 0 1 1-1.83-4.42" />
        <path d="M14.42 2.33v3.25h-3.25" />
      </svg>
      {messages.detail.resetDemo}
    </Button>
  );
}

/**
 * Stage for the live demo. The reset button remounts the demo to reset its state.
 * The height is fixed so a demo growing or shrinking never shifts the rest of the page;
 * content taller than the stage scrolls inside it instead.
 */
export function PatternPreview({
  Preview,
  loadPreview,
  resetKey: outerResetKey,
  stage = "standard",
}: PatternPreviewProps) {
  const messages = useMessages();
  const [innerResetKey, setResetKey] = useState(0);
  const resetKey = outerResetKey ?? innerResetKey;
  const { state, failures, retry } = usePreviewComponent(Preview, loadPreview);
  // "Start over" also tries a demo that failed to load again, whichever button the page shows.
  const [seenResetKey, setSeenResetKey] = useState(resetKey);
  if (resetKey !== seenResetKey) {
    setSeenResetKey(resetKey);
    if (state.status === "failed") retry();
  }

  return (
    <PreviewStage
      size={stage}
      busy={state.status === "loading"}
      overlay={
        <>
          {messages.detail.demoLanguageNote ? (
            <p className="absolute top-4 left-4 text-caption text-canvas-muted">
              {messages.detail.demoLanguageNote}
            </p>
          ) : null}
          {outerResetKey === undefined ? (
            <Button
              variant="quietOnCanvas"
              className="absolute top-3 right-3"
              onClick={() => setResetKey((key) => key + 1)}
            >
              {messages.detail.resetDemo}
            </Button>
          ) : null}
        </>
      }
    >
      {state.status === "loaded" ? createElement(state.Component, { key: resetKey }) : null}
      {state.status === "failed" ? <PreviewFailure failures={failures} onRetry={retry} /> : null}
    </PreviewStage>
  );
}
