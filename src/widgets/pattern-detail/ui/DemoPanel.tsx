import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { useHref, useLocation } from "react-router";

import { patternHeadword, type Pattern } from "@/entities/pattern/model/pattern";
import { useLocale } from "@/shared/i18n/locale";
import { DownloadBundleButton } from "@/features/download-bundle/ui/DownloadBundleButton";
import { useMessages } from "@/shared/i18n/messages";
import { PatternPreview, ResetDemoButton } from "@/widgets/pattern-detail/ui/PatternPreview";
import { SourceViewer } from "@/widgets/pattern-detail/ui/SourceViewer";

type Tab = "preview" | "code";

/** Common phone, tablet and laptop widths in CSS pixels; `full` keeps the inline stage. */
export const VIEWPORTS = [
  { id: "mobile", width: 375 },
  { id: "tablet", width: 768 },
  { id: "desktop", width: 1280 },
  { id: "full", width: undefined },
] as const;

type Viewport = (typeof VIEWPORTS)[number]["id"];

/**
 * True when the frame is wider than the box that holds it, so it scrolls sideways; such a frame
 * starts scrolled to its middle.
 */
function useWiderThan(width: number | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const [wider, setWider] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || width === undefined || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWider(element.scrollWidth > element.clientWidth));
    observer.observe(element);
    // Demos sit in the middle of their window, so start a frame wider than the box centred.
    element.scrollLeft = (element.scrollWidth - element.clientWidth) / 2;
    return () => observer.disconnect();
  }, [width]);
  return { ref, wider: width !== undefined && wider };
}

/**
 * The demo opened on its own (`/demo/:slug`) in a frame of a device's width, so media queries
 * and fixed overlays answer to that width. A frame wider than the page scrolls sideways inside
 * this box instead of widening the page.
 */
function ViewportFrame({
  pattern,
  width,
  resetKey,
}: {
  readonly pattern: Pattern;
  readonly width: number;
  readonly resetKey: number;
}) {
  const locale = useLocale();
  const messages = useMessages();
  const href = useHref(`/demo/${pattern.slug}`);
  const { ref, wider } = useWiderThan(width);
  const title = messages.detail.viewportFrame(patternHeadword(pattern, locale), width);
  return (
    <>
      <div
        ref={ref}
        role="region"
        aria-label={title}
        tabIndex={wider ? 0 : undefined}
        className="h-preview overflow-auto rounded-surface bg-field p-3"
      >
        <iframe
          key={resetKey}
          src={href}
          title={title}
          style={{ width }}
          className="mx-auto block h-full max-w-none rounded-control border border-rule-strong bg-canvas"
        />
      </div>
      {wider ? (
        <p className="mt-2 text-caption text-graphite">{messages.detail.viewportScroll}</p>
      ) : null}
    </>
  );
}

/** Older links point at the implementation section, which now lives in the code tab. */
export const IMPLEMENTATION_ID = "implementation";

/**
 * The live demo and its source, as two tabs over one area. The preview stays mounted while
 * the code is shown, so the demo keeps its state; the source loads the first time its tab
 * opens. Concept entries have no component files, so they show the demo alone.
 */
export function DemoPanel({ pattern }: { readonly pattern: Pattern }) {
  const messages = useMessages();
  const { hash } = useLocation();
  const baseId = useId();
  const tabRefs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({});
  const sources = pattern.kind === "concept" ? undefined : pattern.sources;
  const linkedToCode = sources !== undefined && hash === `#${IMPLEMENTATION_ID}`;
  const [tab, setTab] = useState<Tab>(linkedToCode ? "code" : "preview");
  const [codeOpened, setCodeOpened] = useState(linkedToCode);
  const [resetKey, setResetKey] = useState(0);
  const [viewport, setViewport] = useState<Viewport>("full");
  const width = VIEWPORTS.find(({ id }) => id === viewport)?.width;
  // A link to the implementation section opens the code tab, also after the page has loaded.
  const [seenHash, setSeenHash] = useState(hash);
  if (hash !== seenHash) {
    setSeenHash(hash);
    if (linkedToCode) {
      setTab("code");
      setCodeOpened(true);
    }
  }

  function select(next: Tab) {
    setTab(next);
    if (next === "code") setCodeOpened(true);
  }

  const tabs: readonly { id: Tab; label: string }[] = [
    { id: "preview", label: messages.detail.preview },
    { id: "code", label: messages.detail.code },
  ];

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = tab === "preview" ? "code" : "preview";
    select(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div>
      <div className="mb-3 flex min-h-10 items-end justify-between gap-4">
        {sources ? (
          <div role="tablist" aria-label={messages.detail.preview} className="flex gap-6">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                ref={(element) => {
                  tabRefs.current[id] = element;
                }}
                type="button"
                role="tab"
                id={`${baseId}-${id}-tab`}
                aria-selected={tab === id}
                aria-controls={id === "code" ? IMPLEMENTATION_ID : `${baseId}-preview`}
                tabIndex={tab === id ? 0 : -1}
                onClick={() => select(id)}
                onKeyDown={moveFocus}
                className="-mb-px min-h-10 border-b-2 border-transparent text-body-sm text-graphite hover:text-ink aria-selected:border-ink aria-selected:font-semibold aria-selected:text-ink"
              >
                {label}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        {tab === "preview" ? (
          <ResetDemoButton onReset={() => setResetKey((key) => key + 1)} />
        ) : null}
      </div>

      <div
        id={`${baseId}-preview`}
        role={sources ? "tabpanel" : undefined}
        aria-labelledby={sources ? `${baseId}-preview-tab` : undefined}
        hidden={tab !== "preview"}
      >
        <fieldset className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <legend className="sr-only">{messages.detail.viewport}</legend>
          <div className="inline-flex rounded-control border border-rule p-0.5">
            {VIEWPORTS.map(({ id }) => (
              <label
                key={id}
                className="inline-flex min-h-8 cursor-pointer items-center rounded-control px-3 text-caption text-graphite hover:text-ink has-checked:bg-marker has-checked:text-marker-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ink max-sm:min-h-10"
              >
                <input
                  type="radio"
                  name={`${baseId}-viewport`}
                  value={id}
                  checked={viewport === id}
                  onChange={() => setViewport(id)}
                  className="sr-only"
                />
                {messages.detail.viewports[id]}
              </label>
            ))}
          </div>
          <p aria-live="polite" className="text-caption text-graphite">
            {width === undefined
              ? messages.detail.viewportFull
              : messages.detail.viewportWidth(width)}
          </p>
        </fieldset>
        {width === undefined ? (
          <PatternPreview loadPreview={pattern.loadPreview} resetKey={resetKey} />
        ) : (
          <ViewportFrame pattern={pattern} width={width} resetKey={resetKey} />
        )}
      </div>
      {sources ? (
        <div
          id={IMPLEMENTATION_ID}
          role="tabpanel"
          aria-labelledby={`${baseId}-code-tab`}
          hidden={tab !== "code"}
          className="scroll-mt-20"
        >
          {codeOpened ? (
            <>
              <div className="mb-3">
                <DownloadBundleButton pattern={pattern} sources={sources} />
              </div>
              <SourceViewer sources={sources} />
              <p className="mt-3 text-caption text-graphite">
                {messages.detail.implementationNote}
              </p>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
