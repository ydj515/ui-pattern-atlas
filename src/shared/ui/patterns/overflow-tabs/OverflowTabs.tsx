import { useRef, useState, useLayoutEffect } from "react";
export function OverflowTabs({
  items,
  moreLabel,
}: {
  items: readonly { label: string; content: string }[];
  moreLabel: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [limit, setLimit] = useState(items.length);
  const [selected, setSelected] = useState(0);
  useLayoutEffect(() => {
    const el = container.current;
    if (!el) return;
    function measure() {
      if (!el) return;
      const slots = Math.max(1, Math.floor(el.clientWidth / 72));
      setLimit(slots >= items.length ? items.length : Math.max(0, slots - 1));
    }
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);
  return (
    <div ref={container}>
      <div className="flex rounded-t-lg bg-slate-100 p-0">
        {items.slice(0, limit).map((item, i) => (
          <button
            type="button"
            className="w-[72px] truncate border-b-2 border-transparent py-2 text-xs font-medium text-slate-600 aria-pressed:border-indigo-600 aria-pressed:bg-indigo-50 aria-pressed:text-indigo-800"
            key={item.label}
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
          >
            {item.label}
          </button>
        ))}
        {limit < items.length && (
          <select
            aria-label={moreLabel}
            className="min-w-0 max-w-full flex-1 rounded-md border border-slate-300 bg-white text-xs"
            value={selected >= limit ? selected : ""}
            onChange={(e) => setSelected(Number(e.target.value))}
          >
            <option value="" disabled>
              {moreLabel}
            </option>
            {items.slice(limit).map((item, i) => (
              <option key={item.label} value={limit + i}>
                {item.label}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className="min-h-20 rounded-b-lg border border-slate-200 bg-white px-3 py-3" role="status">
        <span className="mb-1 block text-xs text-slate-500">{items[selected]?.label}</span>
        <strong>{items[selected]?.content}</strong>
      </p>
    </div>
  );
}
