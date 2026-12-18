import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface WidgetSize {
  /** Columns the widget spans. */
  readonly width: number;
  /** Rows the widget spans. */
  readonly height: number;
}

export interface ResizableWidgetLabels {
  readonly board: string;
  /** Name of the resize handle; include the current size. */
  readonly handle: (size: WidgetSize) => string;
  /** How to resize without a pointer; read as the handle's description. */
  readonly instructions: string;
  readonly size: (size: WidgetSize) => string;
}

export interface ResizableWidgetProps {
  readonly columns: number;
  readonly rows: number;
  readonly size: WidgetSize;
  readonly onResize: (size: WidgetSize) => void;
  readonly labels: ResizableWidgetLabels;
  /** The widget's content; change it with `size` to show more in a bigger widget. */
  readonly children: ReactNode;
}

const clamp = (value: number, max: number) => Math.min(max, Math.max(1, value));

/**
 * Widget in the top-left of a grid board whose bottom-right handle changes its width and
 * height in whole cells. Dragging snaps to the nearest cell edge; from the keyboard the
 * handle takes ←/→ for width and ↑/↓ for height. Every new size is announced.
 */
export function ResizableWidget({
  columns,
  rows,
  size,
  onResize,
  labels,
  children,
}: ResizableWidgetProps) {
  const hintId = useId();
  const boardRef = useRef<HTMLDivElement>(null);
  const board = useRef<DOMRect | null>(null);
  const [resizing, setResizing] = useState(false);
  const [message, setMessage] = useState("");

  function resize(next: WidgetSize) {
    const width = clamp(next.width, columns);
    const height = clamp(next.height, rows);
    if (width === size.width && height === size.height) return;
    onResize({ width, height });
    setMessage(labels.size({ width, height }));
  }

  function resizeTo(clientX: number, clientY: number) {
    const rect = board.current;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    resize({
      width: Math.round(((clientX - rect.left) / rect.width) * columns),
      height: Math.round(((clientY - rect.top) / rect.height) * rows),
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const steps: Record<string, readonly [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    resize({ width: size.width + step[0], height: size.height + step[1] });
  }

  return (
    <div className="w-full">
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
            style={{
              left: `${((index % columns) * 100) / columns}%`,
              top: `${(Math.floor(index / columns) * 100) / rows}%`,
              width: `${100 / columns}%`,
              height: `${100 / rows}%`,
            }}
            className="absolute p-1"
          >
            <span className="block size-full rounded-lg border border-dashed border-slate-200" />
          </span>
        ))}
        <div
          style={{
            width: `${(size.width * 100) / columns}%`,
            height: `${(size.height * 100) / rows}%`,
          }}
          className="absolute top-0 left-0 p-1 transition-[width,height] duration-150 ease-out motion-reduce:transition-none"
        >
          <div
            className={`relative size-full overflow-hidden rounded-lg bg-white p-2.5 ring-1 ${resizing ? "shadow-lg ring-2 ring-blue-500" : "shadow-sm ring-slate-200"}`}
          >
            {children}
            <button
              type="button"
              aria-label={labels.handle(size)}
              aria-describedby={hintId}
              onKeyDown={handleKeyDown}
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture?.(event.pointerId);
                board.current = boardRef.current?.getBoundingClientRect() ?? null;
                setResizing(true);
              }}
              onPointerMove={(event) => {
                if (resizing) resizeTo(event.clientX, event.clientY);
              }}
              onPointerUp={() => setResizing(false)}
              onPointerCancel={() => setResizing(false)}
              className="absolute right-0 bottom-0 grid size-7 cursor-nwse-resize place-items-center rounded-tl-lg rounded-br-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
            >
              <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3">
                <path
                  d="M11 4 4 11M11 8 8 11"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <p id={hintId} className="sr-only">
        {labels.instructions}
      </p>
      <p role="status" className="mt-2 h-4 text-xs text-slate-600">
        {message}
      </p>
    </div>
  );
}
