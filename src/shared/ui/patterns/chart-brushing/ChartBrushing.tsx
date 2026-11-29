import { useRef, useState, type PointerEvent } from "react";
export function ChartBrushing({
  values,
  startLabel,
  endLabel,
  unit,
  summaryLabel,
}: {
  values: readonly number[];
  startLabel: string;
  endLabel: string;
  unit: string;
  summaryLabel: string;
}) {
  const [range, setRange] = useState<[number, number]>([1, values.length]);
  const anchor = useRef<number | null>(null);
  function day(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    return Math.min(
      values.length,
      Math.max(1, 1 + Math.floor(((e.clientX - box.left) / box.width) * values.length)),
    );
  }
  function move(end: number) {
    if (anchor.current !== null)
      setRange([Math.min(anchor.current, end), Math.max(anchor.current, end)]);
  }
  const peak = Math.max(1, ...values);
  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <span className="text-xs text-slate-500">{summaryLabel}</span>
        <strong className="text-lg tabular-nums text-teal-800">
          {values.slice(range[0] - 1, range[1]).reduce((total, n) => total + n, 0)}
          {unit}
        </strong>
      </div>
      <div
        className="flex h-20 cursor-crosshair touch-none items-end gap-px overflow-hidden rounded-t-lg border-b border-slate-300 bg-slate-50"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          anchor.current = day(e);
          move(day(e));
        }}
        onPointerMove={(e) => move(day(e))}
        onPointerUp={(e) => {
          move(day(e));
          anchor.current = null;
        }}
        onLostPointerCapture={() => {
          anchor.current = null;
        }}
      >
        {values.map((v, i) => (
          <span
            key={i}
            className={
              i + 1 >= range[0] && i + 1 <= range[1]
                ? "flex-1 rounded-t-sm bg-teal-600"
                : "flex-1 rounded-t-sm bg-slate-300"
            }
            style={{ height: (v / peak) * 100 + "%" }}
          />
        ))}
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-xs text-slate-600">
        {[startLabel, endLabel].map((label, i) => (
          <label key={label}>
            {label}{" "}
            <select
              className="rounded-md border border-slate-200 bg-white px-1.5 py-1"
              value={range[i]}
              onChange={(e) => {
                const n = Number(e.target.value);
                setRange(i === 0 ? [n, Math.max(n, range[1])] : [Math.min(n, range[0]), n]);
              }}
            >
              {values.map((_, j) => (
                <option key={j} value={j + 1}>
                  {j + 1}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <ul
        aria-live="polite"
        className="max-h-24 divide-y divide-slate-100 overflow-auto rounded-lg border border-slate-200"
      >
        {values.slice(range[0] - 1, range[1]).map((v, i) => (
          <li className="flex justify-between px-3 py-1.5 text-xs tabular-nums" key={range[0] + i}>
            <span>{range[0] + i}일</span>
            <strong>
              {v}
              {unit}
            </strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
