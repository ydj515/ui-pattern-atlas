import { useLayoutEffect, useRef, type ReactNode } from "react";

export interface StackingCardItem {
  readonly id: string;
  readonly content: ReactNode;
  /** Classes for the card surface, e.g. its background colour. */
  readonly className?: string;
}

export interface StackingCardsProps {
  /** Name of the scroll area for screen readers. */
  readonly label: string;
  readonly items: readonly StackingCardItem[];
  /** Height of the scroll area in px. */
  readonly height?: number;
  /** Height of every card in px; equal heights keep the stack even. */
  readonly cardHeight?: number;
  /** Space between cards before they stack, in px. */
  readonly gap?: number;
  /** Distance from the top where the first card pins, in px. */
  readonly top?: number;
  /** How much of each covered card stays visible above the next one, in px. */
  readonly peek?: number;
}

function clamp(value: number, max: number) {
  return Math.min(max, Math.max(0, value));
}

function prefersReducedMotion() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
}

/**
 * How far the cards after `index` have slid over it, from 0 (nothing on top) up to the
 * number of cards that follow. `step` is the scroll distance between two cards pinning.
 */
export function coverDepth(scrollTop: number, index: number, count: number, step: number) {
  return clamp(scrollTop / step - index, count - 1 - index);
}

/**
 * Scroll area whose cards pin near the top one after another, so each next card slides up
 * and stacks over the previous one (CSS sticky). Covered cards shrink and dim a little in
 * step with the scroll (one read per animation frame, written straight to the style).
 * Reduced motion turns the stack into a plain list.
 */
export function StackingCards({
  label,
  items,
  height = 288,
  cardHeight = 176,
  gap = 16,
  top = 16,
  peek = 10,
}: StackingCardsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const step = cardHeight + gap - peek;
  const lastPinned = top + (items.length - 1) * peek;
  // Room after the last card so it can pin and the stack can rest before scrolling away.
  const tail = Math.max(gap, height - cardHeight - lastPinned + 48);

  useLayoutEffect(() => {
    const region = scrollRef.current;
    if (!region) return;
    let frame = 0;
    function update() {
      frame = 0;
      const reduce = prefersReducedMotion();
      cardRefs.current.forEach((card, index) => {
        if (!card) return;
        const depth = reduce ? 0 : coverDepth(region!.scrollTop, index, items.length, step);
        card.style.transform = depth > 0 ? `scale(${1 - depth * 0.05})` : "";
        const shade = card.lastElementChild as HTMLElement | null;
        if (shade) shade.style.opacity = String(Math.min(1, depth) * 0.25);
      });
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
  }, [items.length, step]);

  return (
    <div
      ref={scrollRef}
      role="region"
      aria-label={label}
      tabIndex={0}
      className="overflow-y-auto overscroll-contain px-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset"
      style={{ height }}
    >
      <ul className="grid" style={{ gap, marginTop: top }}>
        {items.map((item, index) => (
          <li
            key={item.id}
            ref={(element) => {
              cardRefs.current[index] = element;
            }}
            className={`relative origin-top overflow-hidden rounded-2xl shadow-sm will-change-transform motion-safe:sticky motion-reduce:top-0! ${item.className ?? "bg-white"}`}
            style={{ top: top + index * peek, height: cardHeight }}
          >
            {item.content}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-slate-900 opacity-0"
            />
          </li>
        ))}
        <li aria-hidden="true" style={{ height: tail }} className="motion-reduce:hidden" />
      </ul>
    </div>
  );
}
