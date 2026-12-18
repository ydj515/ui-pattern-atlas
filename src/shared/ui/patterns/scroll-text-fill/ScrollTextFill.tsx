import { useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface ScrollTextFillProps {
  /** Name of the scroll area for screen readers. */
  readonly label: string;
  /** The passage that fills word by word. */
  readonly text: string;
  /** Content that scrolls in after the passage is filled. */
  readonly after?: ReactNode;
  /** Colour of words not reached yet, as #rrggbb; keep it readable on the background. */
  readonly fromColor?: string;
  /** Colour of filled words, as #rrggbb. */
  readonly toColor?: string;
  /** Scroll length, in px, that fills the whole passage. */
  readonly distance?: number;
  /** Height of the scroll area in px. */
  readonly height?: number;
  /** Classes for the scroll area (background). */
  readonly className?: string;
  /** Classes for the passage (size, weight, leading). */
  readonly textClassName?: string;
}

function toRgb(hex: string) {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
}

/** How filled word `index` of `count` is at `progress`: 0 untouched, 1 fully coloured. */
export function wordFill(progress: number, index: number, count: number) {
  return Math.min(1, Math.max(0, progress * count - index));
}

function mix(from: string, to: string, t: number) {
  const a = toRgb(from);
  const b = toRgb(to);
  const [r, g, bl] = a.map((channel, i) => Math.round(channel + (b[i]! - channel) * t));
  return `rgb(${r}, ${g}, ${bl})`;
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Scroll area that pins a passage while its words fill with colour from the first word on,
 * in step with the scroll. Screen readers get the passage as one piece of text; the word
 * spans are hidden from them. Reduced motion shows every word filled.
 */
export function ScrollTextFill({
  label,
  text,
  after,
  fromColor = "#64748b",
  toColor = "#0f172a",
  distance = 360,
  height = 288,
  className = "",
  textClassName = "text-2xl font-semibold",
}: ScrollTextFillProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(/\s+/).filter(Boolean);

  useLayoutEffect(() => {
    const region = scrollRef.current;
    if (!region) return;
    let frame = 0;
    function update() {
      frame = 0;
      const value = prefersReducedMotion() ? 1 : region!.scrollTop / distance;
      setProgress(Math.min(1, Math.max(0, value)));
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
  }, [distance]);

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={`overflow-y-auto overscroll-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset ${className}`}
      style={{ height }}
    >
      <div style={{ height: height + distance }}>
        <div className="sticky top-0 flex items-center px-5" style={{ height }}>
          <p className={textClassName}>
            <span className="sr-only">{text}</span>
            <span aria-hidden="true">
              {words.map((word, index) => (
                <span
                  key={index}
                  style={{
                    color: mix(fromColor, toColor, wordFill(progress, index, words.length)),
                  }}
                >
                  {word}{" "}
                </span>
              ))}
            </span>
          </p>
        </div>
      </div>
      {after}
    </div>
  );
}
