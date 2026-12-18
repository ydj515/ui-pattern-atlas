import { useEffectEvent, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface FilterReflowProps<T> {
  /** Name of the list, e.g. "이번 주 팝업". */
  readonly label: string;
  /** The items that pass the current filter, in display order. */
  readonly items: readonly T[];
  readonly getKey: (item: T) => string;
  readonly renderItem: (item: T) => ReactNode;
  /** Grid layout of the list. */
  readonly className?: string;
}

interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

interface Leaving<T> {
  readonly key: string;
  readonly item: T;
  readonly box: Box;
}

const MOVE_MS = 360;
const FADE_MS = 200;
const EASE = "cubic-bezier(0.2, 0, 0, 1)";

function canAnimate() {
  return (
    typeof Element !== "undefined" &&
    typeof Element.prototype.animate === "function" &&
    !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
}

/** Where a running animation has moved the element from its layout box. */
function currentShift(node: HTMLElement) {
  const transform = getComputedStyle(node).transform;
  if (!transform || transform === "none" || typeof DOMMatrixReadOnly === "undefined") {
    return { x: 0, y: 0 };
  }
  const matrix = new DOMMatrixReadOnly(transform);
  return { x: matrix.m41, y: matrix.m42 };
}

/**
 * Grid that animates a filter change so the reader can follow what moved. Items that no longer
 * pass fade out where they stood, new ones fade in, and the ones that stay slide from their old
 * grid cell to the new one (FLIP: measure First and Last, Invert with a transform, Play it back
 * to none). With reduced motion, or without the Web Animations API, the grid just updates.
 */
export function FilterReflow<T>({
  label,
  items,
  getKey,
  renderItem,
  className = "grid grid-cols-3 gap-2",
}: FilterReflowProps<T>) {
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const boxes = useRef(new Map<string, Box>());
  const shown = useRef<readonly T[]>(items);
  const [leaving, setLeaving] = useState<readonly Leaving<T>[]>([]);
  const keys = items.map(getKey).join("\n");

  const reflow = useEffectEvent(() => {
    const before = boxes.current;
    const previous = shown.current;
    const after = new Map<string, Box>();
    for (const [key, node] of nodes.current) {
      after.set(key, {
        left: node.offsetLeft,
        top: node.offsetTop,
        width: node.offsetWidth,
        height: node.offsetHeight,
      });
    }
    boxes.current = after;
    shown.current = items;
    if (previous === items || !canAnimate()) {
      setLeaving((current) => (current.length ? [] : current));
      return;
    }

    for (const [key, node] of nodes.current) {
      const from = before.get(key);
      const to = after.get(key);
      const shift = currentShift(node);
      for (const animation of node.getAnimations()) animation.cancel();
      if (!to) continue;
      if (!from) {
        node.animate(
          [
            { opacity: 0, transform: "scale(0.92)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: MOVE_MS, delay: FADE_MS / 2, easing: EASE, fill: "backwards" },
        );
        continue;
      }
      const dx = from.left + shift.x - to.left;
      const dy = from.top + shift.y - to.top;
      if (dx || dy) {
        node.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], {
          duration: MOVE_MS,
          easing: EASE,
        });
      }
    }

    const staying = new Set(items.map(getKey));
    const gone = previous.flatMap((item) => {
      const key = getKey(item);
      const box = before.get(key);
      return !staying.has(key) && box ? [{ key, item, box }] : [];
    });
    const goneKeys = new Set(gone.map((entry) => entry.key));
    setLeaving((current) => [
      ...current.filter((entry) => !staying.has(entry.key) && !goneKeys.has(entry.key)),
      ...gone,
    ]);
  });

  useLayoutEffect(() => {
    reflow();
  }, [keys]);

  return (
    <div className="relative">
      <ul aria-label={label} className={`relative ${className}`}>
        {items.map((item) => {
          const key = getKey(item);
          return (
            <li
              key={key}
              ref={(node) => {
                if (!node) return;
                nodes.current.set(key, node);
                return () => {
                  nodes.current.delete(key);
                };
              }}
            >
              {renderItem(item)}
            </li>
          );
        })}
      </ul>
      <div aria-hidden="true" inert className="pointer-events-none absolute inset-0">
        {leaving.map((entry) => (
          <LeavingItem
            key={entry.key}
            box={entry.box}
            onDone={() => setLeaving((current) => current.filter((item) => item !== entry))}
          >
            {renderItem(entry.item)}
          </LeavingItem>
        ))}
      </div>
    </div>
  );
}

function LeavingItem({
  box,
  onDone,
  children,
}: {
  readonly box: Box;
  readonly onDone: () => void;
  readonly children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const done = useEffectEvent(onDone);

  useLayoutEffect(() => {
    const animation = ref.current?.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: "scale(0.9)" },
      ],
      { duration: FADE_MS, easing: "ease-out", fill: "forwards" },
    );
    if (!animation) {
      done();
      return;
    }
    animation.onfinish = () => done();
    return () => animation.cancel();
  }, []);

  return (
    <div ref={ref} className="absolute" style={box}>
      {children}
    </div>
  );
}
