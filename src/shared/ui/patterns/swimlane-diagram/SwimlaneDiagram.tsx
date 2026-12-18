import { useEffect, useRef, useState } from "react";

export interface SwimlaneLane {
  readonly id: string;
  readonly label: string;
}

export interface SwimlaneStep {
  readonly id: string;
  /** Lane (role) that owns the step. */
  readonly lane: string;
  /** Short step name; a space starts a new line in the drawing. */
  readonly label: string;
}

export interface SwimlaneStepInfo {
  readonly index: number;
  readonly total: number;
  readonly lane: string;
  readonly label: string;
  /** Lane the work came from when this step is a hand-off. */
  readonly from?: string;
}

export interface SwimlaneDiagramProps {
  readonly title: string;
  readonly lanes: readonly SwimlaneLane[];
  readonly steps: readonly SwimlaneStep[];
  /** Index of the step shown first. */
  readonly defaultStep?: number;
  readonly labels: {
    /** Buttons that walk the process, e.g. "이전" and "다음". */
    readonly prev: string;
    readonly next: string;
    /** Name of the step list read by screen readers, e.g. "진행 순서". */
    readonly steps: string;
  };
  /** Status line for the current step, e.g. "3/6 · 고객 사진 확인 · 꽃집에서 넘어옴". */
  readonly describe: (info: SwimlaneStepInfo) => string;
}

const W = 380;
const HEAD = 58;
const LANE_H = 58;
const BOX_H = 38;
const GAP = 12;

/**
 * Swimlane diagram walked one step at a time. Each role has a lane, steps sit in their
 * owner's lane in order, and the arrow between two steps bends across lanes wherever work is
 * handed over. Stepping through lights the steps done so far and colours each hand-off it
 * passes. A hidden ordered list gives every step with its owner for screen readers, and the
 * current step is announced.
 */
export function SwimlaneDiagram({
  title,
  lanes,
  steps,
  defaultStep = 0,
  labels,
  describe,
}: SwimlaneDiagramProps) {
  const [current, setCurrent] = useState(defaultStep);
  // A button that becomes disabled drops focus, so hand it to the other one.
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    if (current === 0) nextRef.current?.focus();
    else if (current === steps.length - 1) prevRef.current?.focus();
  }, [current, steps.length]);
  const laneIndex = new Map(lanes.map((lane, index) => [lane.id, index]));
  const laneName = (id: string) => lanes[laneIndex.get(id) ?? 0]?.label ?? "";
  const colW = (W - HEAD) / Math.max(steps.length, 1);
  const box = (index: number) => {
    const step = steps[index]!;
    const x = HEAD + index * colW + GAP / 2;
    const y = (laneIndex.get(step.lane) ?? 0) * LANE_H + (LANE_H - BOX_H) / 2;
    return { x, y, w: colW - GAP, cy: y + BOX_H / 2 };
  };
  const height = lanes.length * LANE_H;
  const step = steps[current];
  const previous = steps[current - 1];

  const buttonClass =
    "rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 focus-visible:outline-none disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent";

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-semibold text-slate-900">{title}</figcaption>
      <svg viewBox={`0 0 ${W} ${height}`} aria-hidden="true" className="w-full select-none">
        {lanes.map((lane, index) => (
          <g key={lane.id}>
            <rect
              x={0}
              y={index * LANE_H}
              width={W}
              height={LANE_H}
              className={index % 2 ? "fill-white" : "fill-slate-50"}
            />
            <line
              x1={0}
              x2={W}
              y1={(index + 1) * LANE_H}
              y2={(index + 1) * LANE_H}
              className="stroke-slate-200"
            />
            <text
              x={8}
              y={index * LANE_H + LANE_H / 2 + 4}
              className={`text-[12px] ${
                step?.lane === lane.id ? "fill-blue-700 font-semibold" : "fill-slate-600"
              }`}
            >
              {lane.label}
            </text>
          </g>
        ))}
        <line x1={HEAD} x2={HEAD} y1={0} y2={height} className="stroke-slate-200" />

        {steps.slice(1).map((to, offset) => {
          const a = box(offset);
          const b = box(offset + 1);
          const x1 = a.x + a.w;
          const x2 = b.x - 1;
          const mid = (x1 + x2) / 2;
          const handoff = steps[offset]!.lane !== to.lane;
          const passed = offset < current;
          const tone = !passed
            ? "stroke-slate-300 fill-slate-300"
            : handoff
              ? "stroke-amber-500 fill-amber-500"
              : "stroke-blue-600 fill-blue-600";
          return (
            <g key={to.id} className={tone}>
              <polyline
                points={`${x1},${a.cy} ${mid},${a.cy} ${mid},${b.cy} ${x2 - 4},${b.cy}`}
                fill="none"
                strokeWidth={passed ? 2 : 1.5}
                strokeDasharray={handoff && !passed ? "3 2" : undefined}
              />
              <polygon
                points={`${x2 - 5},${b.cy - 3.5} ${x2 - 5},${b.cy + 3.5} ${x2},${b.cy}`}
                stroke="none"
              />
            </g>
          );
        })}

        {steps.map((item, index) => {
          const { x, y, w } = box(index);
          const lines = item.label.split(" ");
          const state = index === current ? "now" : index < current ? "done" : "todo";
          return (
            <g key={item.id}>
              <rect
                x={x}
                y={y}
                width={w}
                height={BOX_H}
                rx={5}
                strokeWidth={1.5}
                className={
                  state === "now"
                    ? "fill-blue-600 stroke-blue-600"
                    : state === "done"
                      ? "fill-blue-50 stroke-blue-500"
                      : "fill-white stroke-slate-300"
                }
              />
              <text
                x={x + w / 2}
                y={y + BOX_H / 2 + 4 - (lines.length - 1) * 7}
                textAnchor="middle"
                className={`text-[12px] font-medium ${
                  state === "now"
                    ? "fill-white"
                    : state === "done"
                      ? "fill-slate-900"
                      : "fill-slate-500"
                }`}
              >
                {lines.map((line, nth) => (
                  <tspan key={nth} x={x + w / 2} dy={nth ? 14 : 0}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>

      <ol aria-label={labels.steps} className="sr-only">
        {steps.map((item, index) => (
          <li key={item.id} aria-current={index === current ? "step" : undefined}>
            {laneName(item.lane)}: {item.label}
          </li>
        ))}
      </ol>

      <div className="flex items-center gap-2">
        <p role="status" className="flex-1 text-sm text-slate-700">
          {step &&
            describe({
              index: current,
              total: steps.length,
              lane: laneName(step.lane),
              label: step.label,
              from: previous && previous.lane !== step.lane ? laneName(previous.lane) : undefined,
            })}
        </p>
        <button
          type="button"
          ref={prevRef}
          disabled={current === 0}
          onClick={() => {
            moved.current = true;
            setCurrent(current - 1);
          }}
          className={buttonClass}
        >
          {labels.prev}
        </button>
        <button
          type="button"
          ref={nextRef}
          disabled={current >= steps.length - 1}
          onClick={() => {
            moved.current = true;
            setCurrent(current + 1);
          }}
          className={buttonClass}
        >
          {labels.next}
        </button>
      </div>
    </figure>
  );
}
