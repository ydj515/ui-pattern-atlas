import { useLayoutEffect, useRef, type ReactNode } from "react";

export interface ScrollLinkedZoomProps {
  /** Name of the scroll area for screen readers. */
  readonly label: string;
  /** The element that zooms. It stays pinned while its scale follows the scroll. */
  readonly children: ReactNode;
  /** Content that scrolls in once the zoom has finished. */
  readonly after?: ReactNode;
  /** Scale at the top of the scroll area. */
  readonly from?: number;
  /** Scale after `distance` px of scrolling. `from > to` zooms out, `from < to` zooms in. */
  readonly to?: number;
  /** Scroll length, in px, over which the scale goes from `from` to `to`. */
  readonly distance?: number;
  /** Clip the zoom inside the element's own frame, like a photo zooming within its crop. */
  readonly crop?: boolean;
  /** Classes for the frame around the zooming element (rounding, shadow). */
  readonly frameClassName?: string;
  /** Height of the scroll area in px. */
  readonly height?: number;
  /** Height of the pinned stage the element is centred in; defaults to `height`. */
  readonly stageHeight?: number;
}

function clamp(value: number) {
  return Math.min(1, Math.max(0, value));
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Scroll area whose leading element scales with the scroll position: a big element shrinks
 * into its place (zoom out), or a photo grows inside a fixed crop (zoom in with `crop`).
 * The scale is tied to scrollTop, read once per animation frame and written straight to
 * the style without re-rendering. Reduced motion shows the final scale.
 */
export function ScrollLinkedZoom({
  label,
  children,
  after,
  from = 2,
  to = 1,
  distance = 240,
  crop = false,
  frameClassName = "",
  height = 288,
  stageHeight = height,
}: ScrollLinkedZoomProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const region = scrollRef.current;
    if (!region) return;
    let frame = 0;
    function update() {
      frame = 0;
      const progress = prefersReducedMotion() ? 1 : clamp(region!.scrollTop / distance);
      if (targetRef.current) {
        const scale = from + (to - from) * progress;
        targetRef.current.style.transform = `scale(${Number(scale.toFixed(4))})`;
      }
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    region.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      region.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [from, to, distance]);

  const zooming = <div ref={targetRef}>{children}</div>;

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className="relative overflow-y-auto overscroll-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset"
      style={{ height }}
    >
      <div style={{ height: stageHeight + distance }}>
        <div
          className="sticky top-0 flex items-center justify-center"
          style={{ height: stageHeight }}
        >
          <div className={`${crop ? "overflow-hidden" : ""} ${frameClassName}`}>{zooming}</div>
        </div>
      </div>
      {after ? <div className="relative">{after}</div> : null}
    </div>
  );
}
