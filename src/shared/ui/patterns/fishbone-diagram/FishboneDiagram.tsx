import { useId, useRef, useState, type KeyboardEvent } from "react";

export interface FishboneCategory {
  readonly id: string;
  readonly label: string;
  readonly causes: readonly string[];
}

export interface FishboneDiagramProps {
  /** The effect at the fish's head; a space can wrap it onto two lines. */
  readonly problem: string;
  /** Up to four categories: the first two on top, the rest below. */
  readonly categories: readonly FishboneCategory[];
  readonly defaultCategory?: string;
  /** Name of the category buttons, e.g. "원인 범주". */
  readonly categoriesLabel: string;
}

const W = 380;
const H = 176;
const SPINE_Y = H / 2;
const HEAD_X = 292;
// Where each bone meets the spine, and how far up-left its far end lies.
const BONES = [
  { x: 150, top: true },
  { x: 270, top: true },
  { x: 150, top: false },
  { x: 270, top: false },
] as const;
const RISE = 62;
const LEAN = 40;
const pct = (value: number, of: number) => `${(value / of) * 100}%`;

/**
 * Fishbone (cause-and-effect) diagram. The problem sits at the head, each category is a bone
 * off the spine, and selecting a category draws its causes as ribs on that bone and lists them
 * below. Categories are tabs (arrow keys move between them), the cause list is the tab panel,
 * and the problem is real text, so the whole analysis reads without the drawing.
 */
export function FishboneDiagram({
  problem,
  categories,
  defaultCategory,
  categoriesLabel,
}: FishboneDiagramProps) {
  const id = useId();
  const [selected, setSelected] = useState(defaultCategory ?? categories[0]?.id);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const shown = categories.slice(0, BONES.length);
  const active = shown.find((category) => category.id === selected);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const step =
      event.key === "ArrowRight" || event.key === "ArrowDown"
        ? 1
        : event.key === "ArrowLeft" || event.key === "ArrowUp"
          ? -1
          : 0;
    const target =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? shown.length - 1
          : step
            ? (index + step + shown.length) % shown.length
            : -1;
    if (target < 0) return;
    event.preventDefault();
    const next = shown[target]!;
    setSelected(next.id);
    tabRefs.current.get(next.id)?.focus();
  }

  return (
    <div className="space-y-2">
      <div className="relative" style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0 size-full">
          <line
            x1={12}
            x2={HEAD_X - 2}
            y1={SPINE_Y}
            y2={SPINE_Y}
            strokeWidth={3}
            strokeLinecap="round"
            className="stroke-slate-700"
          />
          <polygon
            points={`${HEAD_X - 10},${SPINE_Y - 6} ${HEAD_X - 10},${SPINE_Y + 6} ${HEAD_X},${SPINE_Y}`}
            className="fill-slate-700"
          />
          {shown.map((category, index) => {
            const bone = BONES[index]!;
            const sign = bone.top ? -1 : 1;
            const endX = bone.x - LEAN;
            const endY = SPINE_Y + sign * RISE;
            const on = category.id === selected;
            return (
              <g key={category.id}>
                <line
                  x1={bone.x}
                  y1={SPINE_Y}
                  x2={endX}
                  y2={endY}
                  strokeWidth={on ? 2.5 : 1.5}
                  className={on ? "stroke-rose-600" : "stroke-slate-400"}
                />
                {on &&
                  category.causes.slice(0, 3).map((cause, nth) => {
                    // Ribs spread evenly along the bone, labels to their left, in list order
                    // from top to bottom (t runs from the bone's far end to the spine).
                    const step = (nth + 1) / (Math.min(category.causes.length, 3) + 1);
                    const t = bone.top ? step : 1 - step;
                    const x = endX + (bone.x - endX) * t;
                    const y = endY + (SPINE_Y - endY) * t;
                    return (
                      <g key={cause}>
                        <line
                          x1={x}
                          y1={y}
                          x2={x - 20}
                          y2={y}
                          strokeWidth={1.5}
                          className="stroke-rose-400"
                        />
                        <text
                          x={x - 23}
                          y={y + 3.5}
                          textAnchor="end"
                          className="fill-slate-800 text-[10px]"
                        >
                          {cause}
                        </text>
                      </g>
                    );
                  })}
              </g>
            );
          })}
        </svg>

        <p
          className="absolute flex -translate-y-1/2 items-center justify-center rounded-lg bg-rose-600 px-2 py-1.5 text-center text-xs leading-snug font-semibold text-white"
          style={{ left: pct(HEAD_X + 2, W), right: 0, top: pct(SPINE_Y, H) }}
        >
          {problem}
        </p>

        <div role="tablist" aria-label={categoriesLabel}>
          {shown.map((category, index) => {
            const bone = BONES[index]!;
            const on = category.id === selected;
            return (
              <button
                key={category.id}
                ref={(element) => {
                  if (element) tabRefs.current.set(category.id, element);
                  else tabRefs.current.delete(category.id);
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${category.id}`}
                aria-selected={on}
                aria-controls={`${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setSelected(category.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-md border px-2 py-0.5 text-xs font-semibold focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 focus-visible:outline-none ${
                  on
                    ? "border-rose-600 bg-rose-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
                style={{
                  left: pct(bone.x - LEAN, W),
                  top: pct(SPINE_Y + (bone.top ? -1 : 1) * (RISE + 9), H),
                }}
              >
                {category.label}
              </button>
            );
          })}
        </div>
      </div>

      {active && (
        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${active.id}`}
          className="rounded-lg bg-slate-50 px-3 py-2"
        >
          <ul className="list-disc space-y-0.5 pl-4 text-sm text-slate-700 marker:text-rose-500">
            {active.causes.map((cause) => (
              <li key={cause}>{cause}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
