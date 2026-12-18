import { useRef, useState, type KeyboardEvent } from "react";

export type CrosstabMeasure = "value" | "rowShare" | "columnShare";

export interface CrosstabCell {
  readonly row: string;
  readonly column: string;
  readonly value: number;
  /** The cell's share of its row total, 0–1. */
  readonly rowShare: number;
  /** The cell's share of its column total, 0–1. */
  readonly columnShare: number;
}

export interface CrosstabProps {
  readonly caption: string;
  /** Header of the row-label column, e.g. "지점". */
  readonly corner: string;
  readonly rows: readonly string[];
  readonly columns: readonly string[];
  /** values[row][column], one number per crossing. */
  readonly values: readonly (readonly number[])[];
  readonly formatValue: (value: number) => string;
  readonly labels: {
    readonly total: string;
    /** Name of the measure switch, e.g. "표시 기준". */
    readonly measure: string;
    readonly measures: Readonly<Record<CrosstabMeasure, string>>;
    /** Status line when no cell is active. */
    readonly summary: string;
    /** Status line for the active cell: what the crossing means in both directions. */
    readonly describe: (cell: CrosstabCell) => string;
  };
  readonly defaultMeasure?: CrosstabMeasure;
}

const MEASURES: readonly CrosstabMeasure[] = ["value", "rowShare", "columnShare"];
const percent = (share: number) => `${Math.round(share * 100)}%`;
const sum = (numbers: readonly number[]) => numbers.reduce((total, value) => total + value, 0);

/**
 * Two categories crossed in one table: a row per item, a column per period, the aggregate where
 * they meet and totals on both edges. Pointing at a cell, or moving to it with the arrow keys,
 * tints its whole row and column and spells the crossing out in a status line. The measure
 * switch shows amounts, or each cell as a share of its row or its column total.
 */
export function Crosstab({
  caption,
  corner,
  rows,
  columns,
  values,
  formatValue,
  labels,
  defaultMeasure = "value",
}: CrosstabProps) {
  const [measure, setMeasure] = useState<CrosstabMeasure>(defaultMeasure);
  const [active, setActive] = useState<readonly [number, number] | null>(null);
  const [cursor, setCursor] = useState<readonly [number, number]>([0, 0]);
  const cells = useRef(new Map<string, HTMLTableCellElement>());

  const rowTotals = values.map((row) => sum(row));
  const columnTotals = columns.map((_, column) => sum(values.map((row) => row[column] ?? 0)));
  const grandTotal = sum(rowTotals);

  function show(value: number, rowTotal: number, columnTotal: number) {
    if (measure === "rowShare") return percent(rowTotal ? value / rowTotal : 0);
    if (measure === "columnShare") return percent(columnTotal ? value / columnTotal : 0);
    return formatValue(value);
  }

  function moveTo(row: number, column: number) {
    const next = [
      Math.min(Math.max(row, 0), rows.length - 1),
      Math.min(Math.max(column, 0), columns.length - 1),
    ] as const;
    setCursor(next);
    cells.current.get(`${next[0]}:${next[1]}`)?.focus();
  }

  function onKeyDown(event: KeyboardEvent, row: number, column: number) {
    const moves: Record<string, readonly [number, number]> = {
      ArrowUp: [row - 1, column],
      ArrowDown: [row + 1, column],
      ArrowLeft: [row, column - 1],
      ArrowRight: [row, column + 1],
      Home: [row, 0],
      End: [row, columns.length - 1],
    };
    const target = moves[event.key];
    if (!target) return;
    event.preventDefault();
    moveTo(target[0], target[1]);
  }

  const status = active
    ? labels.describe({
        row: rows[active[0]]!,
        column: columns[active[1]]!,
        value: values[active[0]]![active[1]]!,
        rowShare: rowTotals[active[0]] ? values[active[0]]![active[1]]! / rowTotals[active[0]]! : 0,
        columnShare: columnTotals[active[1]]
          ? values[active[0]]![active[1]]! / columnTotals[active[1]]!
          : 0,
      })
    : labels.summary;
  const inRow = (row: number) => active?.[0] === row;
  const inColumn = (column: number) => active?.[1] === column;

  return (
    <div className="w-full space-y-2">
      <div
        role="group"
        aria-label={labels.measure}
        className="flex rounded-lg bg-slate-100 p-0.5 text-xs text-slate-600"
      >
        {MEASURES.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={measure === option}
            onClick={() => setMeasure(option)}
            className="h-7 flex-1 rounded-md px-2 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-blue-600 aria-pressed:bg-white aria-pressed:font-medium aria-pressed:text-slate-900 aria-pressed:shadow-sm"
          >
            {labels.measures[option]}
          </button>
        ))}
      </div>
      <table
        className="w-full border-collapse text-right text-xs tabular-nums"
        onPointerLeave={() => setActive(null)}
      >
        <caption className="pb-1 text-left text-xs font-medium text-slate-800">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th scope="col" className="py-1 pr-2 text-left font-medium">
              {corner}
            </th>
            {columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={`px-1.5 py-1 font-medium whitespace-nowrap motion-safe:transition-colors ${inColumn(index) ? "bg-sky-100 text-sky-900" : ""}`}
              >
                {column}
              </th>
            ))}
            <th scope="col" className="py-1 pl-1.5 font-semibold text-slate-700">
              {labels.total}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={row} className="border-b border-slate-100">
              <th
                scope="row"
                className={`py-1 pr-2 text-left font-medium whitespace-nowrap text-slate-800 motion-safe:transition-colors ${inRow(rowIndex) ? "bg-sky-100 text-sky-900" : ""}`}
              >
                {row}
              </th>
              {columns.map((column, columnIndex) => {
                const value = values[rowIndex]?.[columnIndex] ?? 0;
                const isActive = inRow(rowIndex) && inColumn(columnIndex);
                const crossed = inRow(rowIndex) || inColumn(columnIndex);
                return (
                  <td
                    key={column}
                    ref={(node) => {
                      if (node) cells.current.set(`${rowIndex}:${columnIndex}`, node);
                      else cells.current.delete(`${rowIndex}:${columnIndex}`);
                    }}
                    tabIndex={cursor[0] === rowIndex && cursor[1] === columnIndex ? 0 : -1}
                    onPointerEnter={() => setActive([rowIndex, columnIndex])}
                    onFocus={() => {
                      setCursor([rowIndex, columnIndex]);
                      setActive([rowIndex, columnIndex]);
                    }}
                    onBlur={(event) => {
                      if (!event.currentTarget.closest("tbody")?.contains(event.relatedTarget)) {
                        setActive(null);
                      }
                    }}
                    onKeyDown={(event) => onKeyDown(event, rowIndex, columnIndex)}
                    className={`px-1.5 py-1 text-slate-700 outline-none motion-safe:transition-colors focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-inset ${
                      isActive
                        ? "bg-sky-200 font-semibold text-sky-950"
                        : crossed
                          ? "bg-sky-50"
                          : ""
                    }`}
                  >
                    {show(value, rowTotals[rowIndex]!, columnTotals[columnIndex]!)}
                  </td>
                );
              })}
              <td
                className={`py-1 pl-1.5 font-medium text-slate-900 ${inRow(rowIndex) ? "bg-sky-50" : ""}`}
              >
                {measure === "value"
                  ? formatValue(rowTotals[rowIndex]!)
                  : measure === "rowShare"
                    ? percent(1)
                    : percent(grandTotal ? rowTotals[rowIndex]! / grandTotal : 0)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-300 font-medium text-slate-900">
            <th scope="row" className="py-1 pr-2 text-left font-semibold">
              {labels.total}
            </th>
            {columnTotals.map((total, index) => (
              <td
                key={columns[index]}
                className={`px-1.5 py-1 ${inColumn(index) ? "bg-sky-50" : ""}`}
              >
                {measure === "value"
                  ? formatValue(total)
                  : measure === "columnShare"
                    ? percent(1)
                    : percent(grandTotal ? total / grandTotal : 0)}
              </td>
            ))}
            <td className="py-1 pl-1.5 font-semibold">
              {measure === "value" ? formatValue(grandTotal) : percent(1)}
            </td>
          </tr>
        </tfoot>
      </table>
      <p role="status" className="min-h-4 text-xs text-slate-600">
        {status}
      </p>
    </div>
  );
}
