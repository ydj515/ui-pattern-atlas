import { useState } from "react";

export type SortDirection = "ascending" | "descending";

export interface DataBarColumn<Row> {
  readonly key: string;
  readonly label: string;
  readonly value: (row: Row) => number;
  readonly format: (value: number) => string;
  /**
   * "magnitude" grows from the left edge, scaled to the column's largest value.
   * "diverging" grows right for a gain and left for a loss from a centre line.
   */
  readonly bar: "magnitude" | "diverging";
}

export interface DataBarTableProps<Row> {
  readonly caption: string;
  readonly rows: readonly Row[];
  /** Header and text of the row-label column, e.g. "지점". */
  readonly rowHeader: string;
  readonly rowName: (row: Row) => string;
  readonly columns: readonly DataBarColumn<Row>[];
  readonly defaultSort?: { readonly key: string; readonly direction: SortDirection };
  readonly labels: {
    /** Name of a header's sort button, e.g. "연간 매출 기준 정렬". */
    readonly sortBy: (label: string) => string;
    /** Announced after sorting, e.g. "연간 매출 높은 순". */
    readonly sorted: (label: string, direction: SortDirection) => string;
  };
}

/**
 * A table whose numbers stay as text while a bar behind each one shows its size against the
 * rest of its column. Bars are drawn from each row's own value, so they move with their rows
 * when a column is sorted; a diverging column sends losses left of a centre line.
 */
export function DataBarTable<Row>({
  caption,
  rows,
  rowHeader,
  rowName,
  columns,
  defaultSort,
  labels,
}: DataBarTableProps<Row>) {
  const [sort, setSort] = useState(defaultSort ?? null);
  const [announcement, setAnnouncement] = useState("");

  const sortColumn = columns.find((column) => column.key === sort?.key);
  const sorted = sortColumn
    ? rows.toSorted((left, right) => {
        const difference = sortColumn.value(left) - sortColumn.value(right);
        return sort?.direction === "ascending" ? difference : -difference;
      })
    : rows;
  const scale = new Map(
    columns.map((column) => [
      column.key,
      Math.max(...rows.map((row) => Math.abs(column.value(row))), 0) || 1,
    ]),
  );

  function sortBy(column: DataBarColumn<Row>) {
    const direction: SortDirection =
      sort?.key === column.key && sort.direction === "descending" ? "ascending" : "descending";
    setSort({ key: column.key, direction });
    setAnnouncement(labels.sorted(column.label, direction));
  }

  return (
    <div className="w-full">
      <table className="w-full table-fixed border-collapse text-xs tabular-nums">
        <caption className="pb-1.5 text-left font-medium text-slate-800">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th scope="col" className="w-16 py-1.5 pr-2 text-left font-medium">
              {rowHeader}
            </th>
            {columns.map((column) => {
              const active = sort?.key === column.key;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={active ? sort.direction : undefined}
                  className="py-1 pl-2 text-right font-medium"
                >
                  <button
                    type="button"
                    aria-label={labels.sortBy(column.label)}
                    onClick={() => sortBy(column)}
                    className={`inline-flex h-7 items-center gap-1 rounded-md px-1.5 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 ${active ? "text-slate-900" : ""}`}
                  >
                    {column.label}
                    <span
                      aria-hidden="true"
                      className={active ? "text-blue-700" : "text-slate-400"}
                    >
                      {active ? (sort.direction === "descending" ? "↓" : "↑") : "↕"}
                    </span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={rowName(row)} className="border-b border-slate-100">
              <th scope="row" className="py-1 pr-2 text-left font-medium text-slate-800">
                {rowName(row)}
              </th>
              {columns.map((column) => {
                const value = column.value(row);
                const size = (Math.abs(value) / scale.get(column.key)!) * 100;
                return (
                  <td key={column.key} className="py-1 pl-2">
                    {column.bar === "magnitude" ? (
                      <div className="relative flex h-6 items-center justify-end overflow-hidden rounded-sm px-1.5">
                        <span
                          aria-hidden="true"
                          data-bar=""
                          style={{ width: `${size}%` }}
                          className="absolute inset-y-0 left-0 rounded-sm bg-sky-200"
                        />
                        <span className="relative text-slate-900">{column.format(value)}</span>
                      </div>
                    ) : (
                      <div className="flex h-6 items-center gap-1.5">
                        <span aria-hidden="true" className="relative h-4 flex-1">
                          <span className="absolute inset-y-0 left-1/2 w-px bg-slate-300" />
                          <span
                            data-bar=""
                            style={{ width: `${size / 2}%` }}
                            className={`absolute inset-y-0.5 rounded-sm ${value < 0 ? "right-1/2 bg-rose-300" : "left-1/2 bg-emerald-300"}`}
                          />
                        </span>
                        <span className="w-9 shrink-0 text-right text-slate-900">
                          {column.format(value)}
                        </span>
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status" className="sr-only">
        {announcement}
      </p>
    </div>
  );
}
