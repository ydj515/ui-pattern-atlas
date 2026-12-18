import { useId, type CSSProperties } from "react";

export type ChartShape = "line" | "bar";

export interface ChartMorphProps {
  readonly title: string;
  /** One label per value along the x axis, e.g. "월" … "일". */
  readonly labels: readonly string[];
  readonly values: readonly number[];
  readonly shape: ChartShape;
  readonly onShapeChange: (shape: ChartShape) => void;
  /** Name of the shape picker and its two options, e.g. "차트 모양", "선", "막대". */
  readonly shapeLegend: string;
  readonly shapeLabels: { readonly line: string; readonly bar: string };
  /** Writes a value for the labels above the marks and the text alternative, e.g. "180명". */
  readonly format: (value: number) => string;
}

const DOT = 10;

/**
 * Chart that switches between a line and a bar chart by morphing each mark in place: every
 * value keeps its x position while its dot grows down into a bar (or shrinks back), so the
 * reader can follow each value across the change. The connecting line fades out before the
 * bars form and back in after the dots land. The plot is one image whose label lists every
 * value; with reduced motion the shape changes at once.
 */
export function ChartMorph({
  title,
  labels,
  values,
  shape,
  onShapeChange,
  shapeLegend,
  shapeLabels,
  format,
}: ChartMorphProps) {
  const id = useId();
  const top = Math.max(...values, 1) * 1.15;
  const slot = 100 / values.length;
  const barWidth = slot * 0.56;
  const points = values.map((value, index) => ({
    x: slot * (index + 0.5),
    y: (1 - value / top) * 100,
  }));
  const summary = `${title}: ${labels.map((label, index) => `${label} ${format(values[index] ?? 0)}`).join(", ")}`;

  function markStyle(x: number, y: number, index: number): CSSProperties {
    // Both shapes use calc() with the same units, so the browser can interpolate them.
    const box =
      shape === "line"
        ? {
            left: `calc(${x}% - ${DOT / 2}px)`,
            width: `calc(0% + ${DOT}px)`,
            top: `calc(${y}% - ${DOT / 2}px)`,
            height: `calc(0% + ${DOT}px)`,
            borderRadius: `${DOT / 2}px ${DOT / 2}px ${DOT / 2}px ${DOT / 2}px`,
          }
        : {
            left: `calc(${x - barWidth / 2}% - 0px)`,
            width: `calc(${barWidth}% + 0px)`,
            top: `calc(${y}% - 0px)`,
            height: `calc(${100 - y}% + 0px)`,
            borderRadius: "4px 4px 0px 0px",
          };
    return { ...box, transitionDelay: `${index * 30}ms` };
  }

  return (
    <figure className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <figcaption id={`${id}-title`} className="text-sm font-semibold text-slate-900">
          {title}
        </figcaption>
        <fieldset className="flex rounded-lg bg-slate-100 p-0.5 text-xs">
          <legend className="sr-only">{shapeLegend}</legend>
          {(["line", "bar"] as const).map((option) => (
            <label
              key={option}
              className="cursor-pointer rounded-md px-3 py-1 text-slate-600 has-checked:bg-white has-checked:font-semibold has-checked:text-slate-900 has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-blue-600"
            >
              <input
                type="radio"
                name={`${id}-shape`}
                value={option}
                checked={shape === option}
                onChange={() => onShapeChange(option)}
                className="sr-only"
              />
              {shapeLabels[option]}
            </label>
          ))}
        </fieldset>
      </div>

      <div role="img" aria-label={summary} className="space-y-1">
        <div className="relative h-36 border-b border-slate-200">
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className={`absolute inset-0 size-full overflow-visible transition-opacity motion-reduce:transition-none ${shape === "line" ? "opacity-100 delay-300 duration-300" : "opacity-0 duration-150"}`}
          >
            <polyline
              points={points.map((point) => `${point.x},${point.y}`).join(" ")}
              fill="none"
              strokeWidth={2}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className="stroke-blue-600"
            />
          </svg>
          {points.map((point, index) => (
            <span
              key={labels[index]}
              aria-hidden="true"
              style={markStyle(point.x, point.y, index)}
              className="absolute bg-blue-600 ring-2 ring-white transition-[left,top,width,height,border-radius] duration-500 ease-in-out motion-reduce:transition-none"
            />
          ))}
          {points.map((point, index) => (
            <span
              key={labels[index]}
              aria-hidden="true"
              style={{ left: `${point.x}%`, top: `calc(${point.y}% - 22px)` }}
              className="absolute -translate-x-1/2 text-[11px] font-medium whitespace-nowrap text-slate-600 tabular-nums"
            >
              {format(values[index] ?? 0)}
            </span>
          ))}
        </div>
        <div
          aria-hidden="true"
          className="grid text-center text-xs text-slate-500"
          style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}
        >
          {labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>
    </figure>
  );
}
