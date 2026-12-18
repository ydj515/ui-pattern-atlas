import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";

export type Quadrant = "top-left" | "top-right" | "bottom-left" | "bottom-right";

export interface MatrixItem {
  readonly id: string;
  readonly label: string;
}

export interface MatrixAxis {
  /** Axis name, e.g. "영향도". */
  readonly name: string;
  /** Ends of the axis: left/bottom and right/top, e.g. "낮음" and "높음". */
  readonly low: string;
  readonly high: string;
}

export interface TwoByTwoMatrixProps {
  readonly title: string;
  /** Horizontal axis, low on the left. */
  readonly xAxis: MatrixAxis;
  /** Vertical axis, low at the bottom. */
  readonly yAxis: MatrixAxis;
  /** Name of each quadrant, e.g. "바로 하기". */
  readonly quadrants: Readonly<Record<Quadrant, string>>;
  /** Quadrant tinted as the one to aim for. */
  readonly highlight?: Quadrant;
  readonly items: readonly MatrixItem[];
  readonly placement: Readonly<Record<string, Quadrant>>;
  readonly onMove: (itemId: string, to: Quadrant) => void;
  /** Description read on every item, e.g. "방향키로 다른 칸에 옮깁니다". */
  readonly moveHint: string;
}

const ORDER: readonly Quadrant[] = ["top-left", "top-right", "bottom-left", "bottom-right"];

/** Quadrant reached from `from` with an arrow key, or undefined at the edge. */
export function quadrantAfterKey(from: Quadrant, key: string): Quadrant | undefined {
  const [row, col] = from.split("-") as ["top" | "bottom", "left" | "right"];
  if (key === "ArrowUp" && row === "bottom") return `top-${col}`;
  if (key === "ArrowDown" && row === "top") return `bottom-${col}`;
  if (key === "ArrowLeft" && col === "right") return `${row}-left`;
  if (key === "ArrowRight" && col === "left") return `${row}-right`;
  return undefined;
}

interface Drag {
  readonly id: string;
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
  readonly over?: Quadrant;
}

/**
 * 2×2 matrix that sorts items by two criteria. Items are dragged between quadrants with a
 * pointer, or moved with the arrow keys while focused; the item keeps focus in its new
 * quadrant. Each quadrant is a labelled list, so the matrix reads as four named groups, and
 * the parent announces each move.
 */
export function TwoByTwoMatrix({
  title,
  xAxis,
  yAxis,
  quadrants,
  highlight,
  items,
  placement,
  onMove,
  moveHint,
}: TwoByTwoMatrixProps) {
  const id = useId();
  const [drag, setDrag] = useState<Drag | null>(null);
  const cellRefs = useRef(new Map<Quadrant, HTMLElement>());
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const refocus = useRef<string | null>(null);

  // An item that changes quadrant is rendered in another list, so give its focus back.
  useEffect(() => {
    if (refocus.current) itemRefs.current.get(refocus.current)?.focus();
    refocus.current = null;
  }, [placement]);

  function quadrantAt(x: number, y: number) {
    return ORDER.find((quadrant) => {
      const box = cellRefs.current.get(quadrant)?.getBoundingClientRect();
      return box && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    });
  }

  function move(itemId: string, to: Quadrant | undefined) {
    if (!to || placement[itemId] === to) return;
    refocus.current = itemId;
    onMove(itemId, to);
  }

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, item: MatrixItem) {
    const from = placement[item.id];
    if (!from || !event.key.startsWith("Arrow")) return;
    event.preventDefault();
    move(item.id, quadrantAfterKey(from, event.key));
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    setDrag({
      ...drag,
      dx: event.clientX - drag.startX,
      dy: event.clientY - drag.startY,
      over: quadrantAt(event.clientX, event.clientY),
    });
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!drag || drag.pointerId !== event.pointerId) return;
    setDrag(null);
    move(drag.id, quadrantAt(event.clientX, event.clientY));
  }

  const axisText = "text-[11px] whitespace-nowrap text-slate-500";

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-semibold text-slate-900">{title}</figcaption>
      <div className="flex gap-1.5">
        <div className="flex w-7 flex-col items-center justify-between py-1" aria-hidden="true">
          <span className={axisText}>{yAxis.high}</span>
          <span className="text-[11px] font-medium text-slate-700 [writing-mode:vertical-rl] rotate-180">
            {yAxis.name}
          </span>
          <span className={axisText}>{yAxis.low}</span>
        </div>
        <div className="grid flex-1 grid-cols-2 grid-rows-2 gap-1">
          {ORDER.map((quadrant) => {
            const headingId = `${id}-${quadrant}`;
            const members = items.filter((item) => placement[item.id] === quadrant);
            return (
              <section
                key={quadrant}
                ref={(element) => {
                  if (element) cellRefs.current.set(quadrant, element);
                  else cellRefs.current.delete(quadrant);
                }}
                aria-labelledby={headingId}
                className={`min-h-22 rounded-lg border p-1.5 ${
                  drag?.over === quadrant
                    ? "border-blue-500 bg-blue-50"
                    : quadrant === highlight
                      ? "border-emerald-200 bg-emerald-50/60"
                      : "border-slate-200 bg-slate-50"
                }`}
              >
                <h3 id={headingId} className="mb-1 text-xs font-semibold text-slate-700">
                  {quadrants[quadrant]}{" "}
                  <span className="sr-only">
                    {`(${yAxis.name} ${quadrant.startsWith("top") ? yAxis.high : yAxis.low}, ${
                      xAxis.name
                    } ${quadrant.endsWith("right") ? xAxis.high : xAxis.low})`}
                  </span>
                </h3>
                <ul className="flex flex-wrap gap-1">
                  {members.map((item) => {
                    const dragging = drag?.id === item.id;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          ref={(element) => {
                            if (element) itemRefs.current.set(item.id, element);
                            else itemRefs.current.delete(item.id);
                          }}
                          aria-describedby={`${id}-hint`}
                          onKeyDown={(event) => onKeyDown(event, item)}
                          onPointerDown={(event) => {
                            event.currentTarget.setPointerCapture?.(event.pointerId);
                            setDrag({
                              id: item.id,
                              pointerId: event.pointerId,
                              startX: event.clientX,
                              startY: event.clientY,
                              dx: 0,
                              dy: 0,
                            });
                          }}
                          onPointerMove={onPointerMove}
                          onPointerUp={endDrag}
                          onPointerCancel={() => setDrag(null)}
                          style={
                            dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : {}
                          }
                          className={`cursor-grab touch-none rounded-md border bg-white px-2 py-1 text-left text-xs font-medium text-slate-800 select-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:outline-none ${
                            dragging
                              ? "relative z-10 cursor-grabbing border-blue-500 shadow-md"
                              : "border-slate-300"
                          }`}
                        >
                          {item.label}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      <div className="flex justify-between pl-8.5 text-slate-500" aria-hidden="true">
        <span className={axisText}>{xAxis.low}</span>
        <span className="text-[11px] font-medium text-slate-700">{xAxis.name}</span>
        <span className={axisText}>{xAxis.high}</span>
      </div>
      <p id={`${id}-hint`} className="sr-only">
        {moveHint}
      </p>
    </figure>
  );
}
