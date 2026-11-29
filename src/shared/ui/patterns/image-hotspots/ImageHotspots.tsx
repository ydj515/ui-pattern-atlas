import { useState, type ReactNode } from "react";
export function ImageHotspots({
  image,
  points,
}: {
  image: ReactNode;
  points: readonly { x: number; y: number; label: string; detail: string }[];
}) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-slate-200">
        {image}
        {points.map((point, i) => (
          <button
            key={point.label}
            type="button"
            aria-label={point.label}
            aria-pressed={active === i}
            className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white/90 font-bold text-slate-900 shadow-md ring-2 ring-slate-500/40 hover:scale-110 aria-pressed:bg-indigo-700 aria-pressed:text-white"
            style={{ left: point.x + "%", top: point.y + "%" }}
            onClick={() => setActive(active === i ? null : i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p
        role="status"
        className="mt-2 min-h-9 rounded-lg bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 empty:hidden"
      >
        {active !== null && points[active]?.detail}
      </p>
    </div>
  );
}
