import { useLayoutEffect, useRef, type ReactNode } from "react";

export interface ColorSection {
  readonly id: string;
  /** Background colour for this section, as #rrggbb. */
  readonly color: string;
  readonly content: ReactNode;
}

export interface ScrollBackgroundColorProps {
  /** Name of the scroll area for screen readers. */
  readonly label: string;
  /** Sections, each one screen tall; keep every colour light enough for the same text colour. */
  readonly sections: readonly ColorSection[];
  /** Height of the scroll area (and of each section) in px. */
  readonly height?: number;
  readonly className?: string;
}

function toRgb(hex: string) {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
}

/**
 * Background colour for a scroll position: the colours of the two sections on either side
 * are mixed by how far the scroll has passed between them. `steps` rounds to the nearest
 * section instead, with no mixing.
 */
export function backgroundAt(colors: readonly string[], position: number, steps = false) {
  const last = colors.length - 1;
  const clamped = Math.min(last, Math.max(0, position));
  if (steps) {
    const [r, g, b] = toRgb(colors[Math.round(clamped)]!);
    return `rgb(${r}, ${g}, ${b})`;
  }
  const index = Math.min(last, Math.floor(clamped));
  const t = clamped - index;
  const from = toRgb(colors[index]!);
  const to = toRgb(colors[Math.min(last, index + 1)]!);
  const [r, g, b] = from.map((channel, i) => Math.round(channel + (to[i]! - channel) * t));
  return `rgb(${r}, ${g}, ${b})`;
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * Scroll area whose background blends from one section's colour into the next as the
 * scroll passes between them. The colour is worked out once per animation frame and written
 * straight to the style. Reduced motion switches colours section by section without mixing.
 */
export function ScrollBackgroundColor({
  label,
  sections,
  height = 288,
  className = "",
}: ScrollBackgroundColorProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const colors = sections.map((section) => section.color).join(",");

  useLayoutEffect(() => {
    const region = scrollRef.current;
    if (!region) return;
    const palette = colors.split(",");
    let frame = 0;
    function update() {
      frame = 0;
      region!.style.backgroundColor = backgroundAt(
        palette,
        region!.scrollTop / height,
        prefersReducedMotion(),
      );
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
  }, [colors, height]);

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className={`overflow-y-auto overscroll-contain focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset ${className}`}
      style={{ height }}
    >
      {sections.map((section) => (
        <section key={section.id} className="flex flex-col justify-center" style={{ height }}>
          {section.content}
        </section>
      ))}
    </div>
  );
}
