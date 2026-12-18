import { useId, useState } from "react";

/** One input of the projection, set with a slider that starts at its baseline. */
export interface WhatIfAssumption {
  readonly id: string;
  readonly label: string;
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly baseline: number;
  readonly format: (value: number) => string;
}

export type WhatIfValues = Readonly<Record<string, number>>;

export interface WhatIfSliderLabels {
  /** Row names of the two bars, e.g. "지금 그대로" and "바꾼 가정". */
  readonly baseline: string;
  readonly scenario: string;
  /** Button that puts every slider back on its baseline. */
  readonly reset: string;
  /** Text under the bars, announced after every change. */
  readonly status: (values: WhatIfValues, scenario: number, baseline: number) => string;
}

export interface WhatIfSliderProps {
  readonly title: string;
  readonly assumptions: readonly WhatIfAssumption[];
  /** Turns a set of assumption values into the projected result. */
  readonly compute: (values: WhatIfValues) => number;
  readonly format: (value: number) => string;
  readonly labels: WhatIfSliderLabels;
  /** Fixed end of the bar scale, so bars keep their size while sliders move. */
  readonly scaleMax?: number;
}

const baselines = (assumptions: readonly WhatIfAssumption[]): WhatIfValues =>
  Object.fromEntries(assumptions.map((assumption) => [assumption.id, assumption.baseline]));

/**
 * Projection with its assumptions on sliders. Moving a slider recalculates the result at
 * once and draws it next to the baseline (every slider at its starting value), so the
 * difference reads as a length and as text. A reset button returns to the baseline.
 */
export function WhatIfSlider({
  title,
  assumptions,
  compute,
  format,
  labels,
  scaleMax,
}: WhatIfSliderProps) {
  const id = useId();
  const [values, setValues] = useState<WhatIfValues>(() => baselines(assumptions));
  const baseline = compute(baselines(assumptions));
  const scenario = compute(values);
  const top = scaleMax ?? Math.max(baseline, scenario, 1);
  const changed = assumptions.some((assumption) => values[assumption.id] !== assumption.baseline);
  const bars = [
    [labels.baseline, baseline, "bg-slate-400"],
    [labels.scenario, scenario, "bg-blue-600"],
  ] as const;

  return (
    <section aria-labelledby={`${id}-title`} className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 id={`${id}-title`} className="text-sm font-semibold text-slate-900">
          {title}
        </h3>
        <button
          type="button"
          disabled={!changed}
          onClick={() => setValues(baselines(assumptions))}
          className="rounded-md px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none disabled:text-slate-300 disabled:hover:bg-transparent"
        >
          {labels.reset}
        </button>
      </div>

      {assumptions.map((assumption) => {
        const value = values[assumption.id] ?? assumption.baseline;
        const inputId = `${id}-${assumption.id}`;
        const at = (assumption.baseline - assumption.min) / (assumption.max - assumption.min);
        return (
          <div key={assumption.id}>
            <div className="flex items-baseline justify-between text-xs">
              <label htmlFor={inputId} className="text-slate-600">
                {assumption.label}
              </label>
              <span className="font-semibold text-slate-900 tabular-nums">
                {assumption.format(value)}
              </span>
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                style={{ left: `calc(${at * 100}% + ${(0.5 - at) * 16}px)` }}
                className="absolute top-[calc(50%+4px)] h-1.5 w-px bg-slate-400"
              />
              <input
                id={inputId}
                type="range"
                min={assumption.min}
                max={assumption.max}
                step={assumption.step}
                value={value}
                aria-valuetext={assumption.format(value)}
                onChange={(event) =>
                  setValues({ ...values, [assumption.id]: Number(event.target.value) })
                }
                className="relative w-full accent-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              />
            </div>
          </div>
        );
      })}

      <div className="space-y-1.5 border-t border-slate-100 pt-3">
        {bars.map(([name, amount, color]) => (
          <div key={name} className="grid grid-cols-[4.5rem_1fr_5rem] items-center gap-2 text-xs">
            <span className="text-slate-600">{name}</span>
            <span aria-hidden="true" className="h-3">
              <span
                style={{ width: `${Math.min(amount / top, 1) * 100}%` }}
                className={`block h-full rounded-r transition-[width] duration-200 motion-reduce:transition-none ${color}`}
              />
            </span>
            <span className="text-right font-medium text-slate-900 tabular-nums">
              {format(amount)}
            </span>
          </div>
        ))}
        <p role="status" className="pt-1 text-xs text-slate-600">
          {labels.status(values, scenario, baseline)}
        </p>
      </div>
    </section>
  );
}
