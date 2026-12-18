import { useId, useState } from "react";

export interface SubtotalColumn<Row> {
  readonly label: string;
  readonly value: (row: Row) => number;
}

export interface SubtotalGroup<Row> {
  readonly id: string;
  readonly label: string;
  readonly rows: readonly Row[];
}

export interface GroupSubtotalsProps<Row> {
  readonly caption: string;
  /** Header of the row-label column, e.g. "지점". */
  readonly rowHeader: string;
  readonly rowName: (row: Row) => string;
  readonly columns: readonly SubtotalColumn<Row>[];
  readonly groups: readonly SubtotalGroup<Row>[];
  readonly formatValue: (value: number) => string;
  readonly labels: {
    /** Name of a group's subtotal row, e.g. "강북 소계". */
    readonly subtotal: (group: SubtotalGroup<Row>) => string;
    /** How many rows a group holds, e.g. "4곳". */
    readonly count: (size: number) => string;
    readonly total: string;
    readonly collapseAll: string;
    readonly expandAll: string;
  };
  readonly defaultCollapsed?: readonly string[];
}

const sum = (numbers: readonly number[]) => numbers.reduce((total, value) => total + value, 0);

/**
 * Rows grouped under a subtotal row that closes each group, with a grand total at the bottom.
 * The subtotal row is the group's toggle: collapsing a group hides its rows and leaves the
 * subtotal, so the table can be read at group level and opened where it matters.
 */
export function GroupSubtotals<Row>({
  caption,
  rowHeader,
  rowName,
  columns,
  groups,
  formatValue,
  labels,
  defaultCollapsed = [],
}: GroupSubtotalsProps<Row>) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set(defaultCollapsed));
  const baseId = useId();
  const allCollapsed = groups.every((group) => collapsed.has(group.id));

  function toggle(id: string) {
    setCollapsed((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="w-full space-y-1">
      <div className="flex items-center justify-between gap-2">
        <p id={`${baseId}-caption`} className="text-xs font-medium text-slate-800">
          {caption}
        </p>
        <button
          type="button"
          onClick={() =>
            setCollapsed(allCollapsed ? new Set() : new Set(groups.map((group) => group.id)))
          }
          className="h-6 shrink-0 rounded-md border border-slate-200 px-2 text-xs text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          {allCollapsed ? labels.expandAll : labels.collapseAll}
        </button>
      </div>
      <table
        aria-labelledby={`${baseId}-caption`}
        className="w-full border-collapse text-right text-xs tabular-nums"
      >
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th scope="col" className="py-1 pr-2 text-left font-medium">
              {rowHeader}
            </th>
            {columns.map((column) => (
              <th key={column.label} scope="col" className="px-1.5 py-1 font-medium">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => {
          const isCollapsed = collapsed.has(group.id);
          const rowIds = group.rows.map((_, index) => `${baseId}-${group.id}-${index}`);
          return (
            <tbody key={group.id}>
              {group.rows.map((row, index) => (
                <tr
                  key={rowName(row)}
                  id={rowIds[index]}
                  hidden={isCollapsed}
                  className="border-b border-slate-100 text-slate-700"
                >
                  <th scope="row" className="py-1 pr-2 pl-6 text-left font-normal">
                    {rowName(row)}
                  </th>
                  {columns.map((column) => (
                    <td key={column.label} className="px-1.5 py-1">
                      {formatValue(column.value(row))}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-b border-slate-200 bg-slate-50 font-medium text-slate-900">
                <th scope="row" className="py-0.5 pr-2 text-left font-medium">
                  <button
                    type="button"
                    aria-expanded={!isCollapsed}
                    aria-controls={rowIds.join(" ")}
                    onClick={() => toggle(group.id)}
                    className="flex h-6 items-center gap-1 rounded-md pr-1.5 whitespace-nowrap hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
                  >
                    <span
                      aria-hidden="true"
                      className={`grid w-5 place-items-center text-slate-500 motion-safe:transition-transform ${isCollapsed ? "" : "rotate-90"}`}
                    >
                      ›
                    </span>
                    {labels.subtotal(group)}{" "}
                    <span className="font-normal text-slate-500">
                      {labels.count(group.rows.length)}
                    </span>
                  </button>
                </th>
                {columns.map((column) => (
                  <td key={column.label} className="px-1.5 py-0.5">
                    {formatValue(sum(group.rows.map(column.value)))}
                  </td>
                ))}
              </tr>
            </tbody>
          );
        })}
        <tfoot>
          <tr className="border-t-2 border-slate-300 font-semibold text-slate-900">
            <th scope="row" className="py-1 pr-2 text-left">
              {labels.total}
            </th>
            {columns.map((column) => (
              <td key={column.label} className="px-1.5 py-1">
                {formatValue(sum(groups.flatMap((group) => group.rows.map(column.value))))}
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
