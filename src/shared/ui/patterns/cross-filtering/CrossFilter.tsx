import { useId } from "react";

/** One selectable category with everything the other views need to follow it. */
export interface CrossFilterCategory {
  readonly label: string;
  /** Main measure, e.g. sales in won. */
  readonly value: number;
  /** Count measure, e.g. orders. */
  readonly count: number;
  /** Main measure split over `trendLabels`, e.g. one value per weekday. */
  readonly trend: readonly number[];
  /** Main measure split over `breakdownLabels`, e.g. one value per menu group. */
  readonly breakdown: readonly number[];
}

export interface CrossFilterLabels {
  /** Title of the category chart that acts as the filter, e.g. "매장별 매출". */
  readonly categories: string;
  readonly value: string;
  readonly count: string;
  readonly average: string;
  readonly trend: string;
  readonly breakdown: string;
  /** Button that removes the filter, e.g. "전체 보기". */
  readonly clear: string;
  /** Status line; `share` is the selected category's part of the whole (0–1). */
  readonly status: (selected: string | null, share: number) => string;
}

export interface CrossFilterProps {
  readonly categories: readonly CrossFilterCategory[];
  readonly trendLabels: readonly string[];
  readonly breakdownLabels: readonly string[];
  /** Label of the selected category, or null for all of them. */
  readonly selected: string | null;
  readonly onSelectedChange: (selected: string | null) => void;
  readonly labels: CrossFilterLabels;
  readonly format: (value: number) => string;
  readonly formatCount: (count: number) => string;
  readonly formatAverage: (average: number) => string;
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
const sumAt = (rows: readonly (readonly number[])[], length: number) =>
  Array.from({ length }, (_, index) => sum(rows.map((row) => row[index] ?? 0)));

/**
 * Small dashboard where the category bars are also the filter. Pressing a bar narrows the
 * metrics, the trend and the breakdown to that category; pressing it again (or the clear
 * button) brings back the whole. The bars are toggle buttons, and a status line says what the
 * dashboard is showing.
 */
export function CrossFilter({
  categories,
  trendLabels,
  breakdownLabels,
  selected,
  onSelectedChange,
  labels,
  format,
  formatCount,
  formatAverage,
}: CrossFilterProps) {
  const id = useId();
  const total = sum(categories.map((category) => category.value));
  const current = categories.find((category) => category.label === selected);
  const scope = current ? [current] : categories;
  const value = sum(scope.map((category) => category.value));
  const count = sum(scope.map((category) => category.count));
  const trend = sumAt(
    scope.map((category) => category.trend),
    trendLabels.length,
  );
  const breakdown = sumAt(
    scope.map((category) => category.breakdown),
    breakdownLabels.length,
  );
  const top = Math.max(...categories.map((category) => category.value), 1);
  const trendTop = Math.max(...trend, 1);
  const breakdownTop = Math.max(...breakdown, 1);
  const metrics = [
    [labels.value, format(value)],
    [labels.count, formatCount(count)],
    [labels.average, formatAverage(count ? value / count : 0)],
  ] as const;

  return (
    <div className="space-y-2">
      <section aria-labelledby={`${id}-categories`} className="space-y-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 id={`${id}-categories`} className="text-sm font-semibold text-slate-900">
              {labels.categories}
            </h3>
            <p role="status" className="text-xs text-slate-600">
              {labels.status(current?.label ?? null, total ? value / total : 0)}
            </p>
          </div>
          <button
            type="button"
            disabled={!current}
            onClick={() => onSelectedChange(null)}
            className="shrink-0 rounded-md px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none disabled:text-slate-300 disabled:hover:bg-transparent"
          >
            {labels.clear}
          </button>
        </div>
        <ul>
          {categories.map((category) => {
            const pressed = category === current;
            const muted = current !== undefined && !pressed;
            return (
              <li key={category.label}>
                <button
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => onSelectedChange(pressed ? null : category.label)}
                  className="grid w-full grid-cols-[2.5rem_1fr_4.5rem] items-center gap-2 rounded-md px-1 py-0.5 text-left text-xs hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none"
                >
                  <span className={pressed ? "font-semibold text-slate-900" : "text-slate-600"}>
                    {category.label}
                  </span>
                  <span aria-hidden="true" className="h-3">
                    <span
                      style={{ width: `${(category.value / top) * 100}%` }}
                      className={`block h-full rounded-r transition-colors motion-reduce:transition-none ${muted ? "bg-slate-200" : "bg-blue-600"}`}
                    />
                  </span>
                  <span
                    className={`text-right tabular-nums ${muted ? "text-slate-400" : "text-slate-900"}`}
                  >
                    {format(category.value)}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <dl className="grid grid-cols-3 gap-2">
        {metrics.map(([name, text]) => (
          <div key={name} className="rounded-lg bg-slate-50 px-2 py-1">
            <dt className="text-[11px] text-slate-500">{name}</dt>
            <dd className="text-sm font-semibold text-slate-900 tabular-nums">{text}</dd>
          </div>
        ))}
      </dl>

      <div className="grid grid-cols-2 gap-4">
        <section aria-labelledby={`${id}-trend`}>
          <h3 id={`${id}-trend`} className="text-xs font-medium text-slate-700">
            {labels.trend}
          </h3>
          <ul className="mt-1 flex h-14 gap-1">
            {trendLabels.map((label, index) => {
              const amount = trend[index] ?? 0;
              return (
                <li key={label} className="flex h-full flex-1 flex-col text-center">
                  <span aria-hidden="true" className="flex flex-1 items-end">
                    <span
                      style={{ height: `${(amount / trendTop) * 100}%` }}
                      className="block w-full rounded-t-sm bg-blue-600 transition-[height] duration-300 motion-reduce:transition-none"
                    />
                  </span>
                  <span className="mt-0.5 text-[10px] text-slate-500">{label}</span>
                  <span className="sr-only">{format(amount)}</span>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby={`${id}-breakdown`}>
          <h3 id={`${id}-breakdown`} className="text-xs font-medium text-slate-700">
            {labels.breakdown}
          </h3>
          <ul className="mt-1">
            {breakdownLabels.map((label, index) => {
              const amount = breakdown[index] ?? 0;
              return (
                <li
                  key={label}
                  className="grid grid-cols-[2.25rem_1fr_2rem] items-center gap-1 text-[11px] leading-[15px]"
                >
                  <span className="text-slate-600">{label}</span>
                  <span aria-hidden="true" className="h-2">
                    <span
                      style={{ width: `${(amount / breakdownTop) * 100}%` }}
                      className="block h-full rounded-r-sm bg-blue-400 transition-[width] duration-300 motion-reduce:transition-none"
                    />
                  </span>
                  <span className="text-right text-slate-900 tabular-nums">
                    {value ? Math.round((amount / value) * 100) : 0}%
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
