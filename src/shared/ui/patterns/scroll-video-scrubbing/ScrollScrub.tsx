import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface ScrubState {
  /** 0 at the first frame, 1 at the last. */
  readonly progress: number;
  /** Frame index, 0 to frameCount - 1. */
  readonly frame: number;
  /** Playback point in seconds; set a video's currentTime to this. */
  readonly time: number;
}

export interface ScrollScrubProps {
  /** Name of the scroll area for screen readers. */
  readonly label: string;
  /** Draws the scene for the current point, e.g. `video.currentTime = time` in an effect. */
  readonly children: (state: ScrubState) => ReactNode;
  /** Content that scrolls in after the last frame. */
  readonly after?: ReactNode;
  /** Number of distinct frames; the scene only re-renders when the frame changes. */
  readonly frameCount?: number;
  /** Length of the scene in seconds. */
  readonly duration?: number;
  /** Scroll length, in px, that plays the scene from start to end. */
  readonly distance?: number;
  /** Height of the scroll area in px. */
  readonly height?: number;
  /** With reduced motion, the scene jumps between this many still points instead of playing. */
  readonly reducedMotionSteps?: number;
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Frame shown for a scroll position. Reduced motion snaps to the end of one of `steps`
 * equal parts (the first part already shows a finished step), so nothing plays continuously.
 */
export function frameAt(
  scrollTop: number,
  distance: number,
  frameCount: number,
  reducedSteps?: number,
) {
  const progress = Math.min(1, Math.max(0, scrollTop / distance));
  const last = frameCount - 1;
  if (reducedSteps) {
    const step = Math.max(1, Math.ceil(progress * reducedSteps));
    return Math.round((step / reducedSteps) * last);
  }
  return Math.round(progress * last);
}

/**
 * Scroll area that pins a scene and lets the scroll position choose its playback point, like
 * dragging a video's timeline. It reads scrollTop once per animation frame and re-renders only
 * when the frame changes. For a real video, render a muted <video> in `children` and set its
 * currentTime from `time`; encode it with a keyframe every few frames so seeking stays smooth.
 */
export function ScrollScrub({
  label,
  children,
  after,
  frameCount = 60,
  duration = 4,
  distance = 480,
  height = 288,
  reducedMotionSteps = 4,
}: ScrollScrubProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(0);

  useLayoutEffect(() => {
    const region = scrollRef.current;
    if (!region) return;
    let pending = 0;
    function update() {
      pending = 0;
      const steps = prefersReducedMotion() ? reducedMotionSteps : undefined;
      setFrame(frameAt(region!.scrollTop, distance, frameCount, steps));
    }
    function onScroll() {
      if (!pending) pending = requestAnimationFrame(update);
    }
    update();
    region.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      region.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(pending);
    };
  }, [distance, frameCount, reducedMotionSteps]);

  const progress = frameCount > 1 ? frame / (frameCount - 1) : 1;

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-y-auto overscroll-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset"
      style={{ height }}
    >
      <div style={{ height: height + distance }}>
        <div className="sticky top-0" style={{ height }}>
          {children({ progress, frame, time: progress * duration })}
        </div>
      </div>
      {after}
    </div>
  );
}
