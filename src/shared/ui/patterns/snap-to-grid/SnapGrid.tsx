import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

export interface GridCell {
  /** 0-based column. */
  readonly column: number;
  /** 0-based row. */
  readonly row: number;
}

export interface GridWidget extends GridCell {
  readonly id: string;
  readonly name: string;
  /** What the widget shows, as text, e.g. "3°". Passed to `labels.widget` so it is read too. */
  readonly value?: string;
  readonly content: ReactNode;
}

export interface SnapGridLabels {
  readonly board: string;
  /** How to move a widget without a pointer; read as each widget's description. */
  readonly instructions: string;
  /** Names a cell; row and column are 1-based. */
  readonly cell: (row: number, column: number) => string;
  readonly widget: (name: string, cell: string, value?: string) => string;
  readonly picked: (name: string, cell: string) => string;
  readonly over: (cell: string, occupant?: string) => string;
  readonly dropped: (name: string, cell: string) => string;
  readonly blocked: (name: string, occupant: string) => string;
  readonly cancelled: (name: string) => string;
}

export interface SnapGridProps {
  readonly columns: number;
  readonly rows: number;
  readonly widgets: readonly GridWidget[];
  readonly onMove: (id: string, cell: GridCell) => void;
  readonly labels: SnapGridLabels;
}

interface Drag {
  readonly id: string;
  readonly origin: GridCell;
  readonly target: GridCell;
  readonly dx: number;
  readonly dy: number;
  readonly byPointer: boolean;
}

const clamp = (value: number, max: number) => Math.min(max, Math.max(0, value));

/**
 * Board of 1×1 widgets on a fixed grid. A widget follows the pointer freely while dragged,
 * the cell it will land in is outlined, and on release it settles into that cell. From the
 * keyboard: Enter or Space picks a widget up, the arrow keys move the outline one cell at a
 * time, Enter or Space drops it and Escape puts it back. Each step is announced.
 */
export function SnapGrid({ columns, rows, widgets, onMove, labels }: SnapGridProps) {
  const hintId = useId();
  const boardRef = useRef<HTMLDivElement>(null);
  const pointerStart = useRef({ x: 0, y: 0 });
  const pitch = useRef({ x: 0, y: 0 });
  const [drag, setDrag] = useState<Drag | null>(null);
  const [settle, setSettle] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [message, setMessage] = useState("");

  const cellName = (cell: GridCell) => labels.cell(cell.row + 1, cell.column + 1);
  const occupantOf = (cell: GridCell, id: string) =>
    widgets.find(
      (widget) => widget.id !== id && widget.column === cell.column && widget.row === cell.row,
    );

  function measure() {
    const rect = boardRef.current?.getBoundingClientRect();
    pitch.current = { x: (rect?.width ?? 0) / columns, y: (rect?.height ?? 0) / rows };
  }

  function pickUp(widget: GridWidget, byPointer: boolean) {
    measure();
    const origin = { column: widget.column, row: widget.row };
    setSettle(null);
    setDrag({ id: widget.id, origin, target: origin, dx: 0, dy: 0, byPointer });
  }

  // Start from where the widget was let go and glide into its cell on the next frames.
  function glide(id: string, dx: number, dy: number) {
    if (dx === 0 && dy === 0) return;
    setSettle({ id, dx, dy });
    requestAnimationFrame(() => requestAnimationFrame(() => setSettle(null)));
  }

  function drop(current: Drag) {
    setDrag(null);
    const widget = widgets.find((item) => item.id === current.id);
    if (!widget) return;
    const { origin, target } = current;
    const occupant = occupantOf(target, current.id);
    const moved = target.column !== origin.column || target.row !== origin.row;
    if (!moved || occupant) {
      glide(current.id, current.dx, current.dy);
      if (occupant) setMessage(labels.blocked(widget.name, occupant.name));
      else if (!current.byPointer) setMessage(labels.cancelled(widget.name));
      return;
    }
    onMove(current.id, target);
    glide(
      current.id,
      current.dx - (target.column - origin.column) * pitch.current.x,
      current.dy - (target.row - origin.row) * pitch.current.y,
    );
    setMessage(labels.dropped(widget.name, cellName(target)));
  }

  function cancel(current: Drag) {
    setDrag(null);
    glide(current.id, current.dx, current.dy);
    const widget = widgets.find((item) => item.id === current.id);
    if (widget) setMessage(labels.cancelled(widget.name));
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, widget: GridWidget) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointerStart.current = { x: event.clientX, y: event.clientY };
    pickUp(widget, true);
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag?.byPointer) return;
    const dx = event.clientX - pointerStart.current.x;
    const dy = event.clientY - pointerStart.current.y;
    const step = (delta: number, size: number) => (size > 0 ? Math.round(delta / size) : 0);
    const target = {
      column: clamp(drag.origin.column + step(dx, pitch.current.x), columns - 1),
      row: clamp(drag.origin.row + step(dy, pitch.current.y), rows - 1),
    };
    setDrag({ ...drag, dx, dy, target });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, widget: GridWidget) {
    const holding = drag?.id === widget.id && !drag.byPointer ? drag : null;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (holding) {
        drop(holding);
      } else {
        pickUp(widget, false);
        setMessage(labels.picked(widget.name, cellName(widget)));
      }
      return;
    }
    if (!holding) return;
    if (event.key === "Escape") {
      event.preventDefault();
      cancel(holding);
      return;
    }
    const moves: Record<string, readonly [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const target = {
      column: clamp(holding.target.column + move[0], columns - 1),
      row: clamp(holding.target.row + move[1], rows - 1),
    };
    setDrag({ ...holding, target });
    setMessage(labels.over(cellName(target), occupantOf(target, widget.id)?.name));
  }

  const blocked = drag ? occupantOf(drag.target, drag.id) !== undefined : false;
  const place = (cell: GridCell) => ({
    left: `${(cell.column * 100) / columns}%`,
    top: `${(cell.row * 100) / rows}%`,
    width: `${100 / columns}%`,
    height: `${100 / rows}%`,
  });

  return (
    <div className="w-full">
      <p id={hintId} className="sr-only">
        {labels.instructions}
      </p>
      <div
        ref={boardRef}
        role="group"
        aria-label={labels.board}
        style={{ aspectRatio: `${columns} / ${rows}` }}
        className="relative w-full touch-none rounded-xl border border-slate-200 bg-slate-50 select-none"
      >
        {Array.from({ length: columns * rows }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            style={place({ column: index % columns, row: Math.floor(index / columns) })}
            className="absolute p-1"
          >
            <span className="block size-full rounded-lg border border-dashed border-slate-200" />
          </span>
        ))}
        {drag && (
          <span
            aria-hidden="true"
            data-snap-target=""
            style={place(drag.target)}
            className="absolute p-1"
          >
            <span
              className={`block size-full rounded-lg border-2 ${blocked ? "border-rose-400 bg-rose-50" : "border-blue-500 bg-blue-100/70"}`}
            />
          </span>
        )}
        {widgets.map((widget) => {
          const dragging = drag?.id === widget.id;
          const offset = dragging ? drag : settle?.id === widget.id ? settle : null;
          return (
            <button
              key={widget.id}
              type="button"
              aria-label={labels.widget(widget.name, cellName(widget), widget.value)}
              aria-describedby={hintId}
              onPointerDown={(event) => handlePointerDown(event, widget)}
              onPointerMove={handlePointerMove}
              onPointerUp={() => drag?.byPointer && drop(drag)}
              onPointerCancel={() => drag?.byPointer && cancel(drag)}
              onKeyDown={(event) => handleKeyDown(event, widget)}
              onBlur={() => drag && !drag.byPointer && drag.id === widget.id && cancel(drag)}
              style={{
                ...place(widget),
                transform: offset ? `translate(${offset.dx}px, ${offset.dy}px)` : undefined,
              }}
              className={`group absolute p-1 text-left outline-none ${dragging ? "z-10 cursor-grabbing" : "cursor-grab"} ${offset ? "" : "transition-transform duration-200 ease-out motion-reduce:transition-none"}`}
            >
              <span
                className={`flex size-full flex-col justify-between rounded-lg bg-white p-2 ring-1 group-focus-visible:ring-2 group-focus-visible:ring-blue-600 ${dragging ? "shadow-lg ring-blue-500" : "shadow-sm ring-slate-200"}`}
              >
                {widget.content}
              </span>
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-2 h-4 text-xs text-slate-600">
        {message}
      </p>
    </div>
  );
}
