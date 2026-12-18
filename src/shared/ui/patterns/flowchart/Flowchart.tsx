import { useEffect, useId, useRef, useState } from "react";

export type FlowNodeKind = "start" | "decision" | "end";

export interface FlowNode {
  readonly id: string;
  readonly kind: FlowNodeKind;
  readonly label: string;
  /** Centre of the shape in the chart's viewBox units. */
  readonly x: number;
  readonly y: number;
  /** Start: the node that follows it. */
  readonly next?: string;
  /** Decision: the nodes the "yes" and "no" answers lead to. */
  readonly yes?: string;
  readonly no?: string;
}

export interface FlowchartLabels {
  /** Answer buttons and edge labels, e.g. "예" and "아니오". */
  readonly yes: string;
  readonly no: string;
  /** Button that clears every answer, e.g. "처음부터". */
  readonly restart: string;
  /** Name of the step list read by screen readers, e.g. "단계와 갈림길". */
  readonly steps: string;
}

export interface FlowchartProps {
  readonly title: string;
  readonly nodes: readonly FlowNode[];
  readonly startId: string;
  /** Answers already given, by decision id (true is "yes"). */
  readonly defaultAnswers?: Readonly<Record<string, boolean>>;
  /** Size of the drawing in viewBox units; node coordinates use the same units. */
  readonly width: number;
  readonly height: number;
  readonly labels: FlowchartLabels;
  /** Line announced when the path reaches an end, e.g. (label) => `결과: ${label}`. */
  readonly describeEnd: (label: string) => string;
}

const SIZE: Record<FlowNodeKind, readonly [width: number, height: number]> = {
  start: [130, 32],
  decision: [180, 40],
  end: [130, 32],
};

interface Edge {
  readonly from: FlowNode;
  readonly to: FlowNode;
  readonly label?: string;
}

/** Points of an edge: straight down, straight right, or down then right. */
function edgePoints({ from, to }: Edge): readonly (readonly [number, number])[] {
  const [fw, fh] = SIZE[from.kind];
  const [tw, th] = SIZE[to.kind];
  if (from.x === to.x) {
    return [
      [from.x, from.y + fh / 2],
      [to.x, to.y - th / 2],
    ];
  }
  if (from.y === to.y) {
    return [
      [from.x + fw / 2, from.y],
      [to.x - tw / 2, to.y],
    ];
  }
  return [
    [from.x, from.y + fh / 2],
    [from.x, to.y],
    [to.x - tw / 2, to.y],
  ];
}

function arrowHead([x, y]: readonly [number, number], down: boolean) {
  return down
    ? `${x - 4},${y - 7} ${x + 4},${y - 7} ${x},${y}`
    : `${x - 7},${y - 4} ${x - 7},${y + 4} ${x},${y}`;
}

/**
 * Flowchart that is walked by answering its conditions. The current decision is asked under
 * the drawing with yes and no buttons; each answer lights the branch it takes until an end is
 * reached. The drawing is decorative for screen readers: a hidden list names every step and
 * where each answer leads, and the question or result is announced as it changes.
 */
export function Flowchart({
  title,
  nodes,
  startId,
  defaultAnswers = {},
  width,
  height,
  labels,
  describeEnd,
}: FlowchartProps) {
  const id = useId();
  const [answers, setAnswers] = useState<Readonly<Record<string, boolean>>>(defaultAnswers);
  // The answer buttons leave when an end is reached and the restart button is disabled at the
  // start, so focus moves to whichever control is there next.
  const focusNext = useRef<"answer" | "restart" | null>(null);
  const answerRef = useRef<HTMLButtonElement>(null);
  const restartRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const target = focusNext.current === "answer" ? answerRef : restartRef;
    if (focusNext.current) target.current?.focus();
    focusNext.current = null;
  });
  const byId = new Map(nodes.map((node) => [node.id, node]));

  const path: FlowNode[] = [];
  for (let node = byId.get(startId); node && !path.includes(node);) {
    path.push(node);
    if (node.kind === "start") node = node.next ? byId.get(node.next) : undefined;
    else if (node.kind === "decision" && node.id in answers)
      node = byId.get((answers[node.id] ? node.yes : node.no) ?? "");
    else break;
  }
  const current = path.at(-1);
  const taken = (edge: Edge) => {
    const index = path.indexOf(edge.from);
    return index >= 0 && path[index + 1] === edge.to;
  };

  const edges: Edge[] = nodes.flatMap((node) => {
    const link = (target: string | undefined, label?: string) => {
      const to = target ? byId.get(target) : undefined;
      return to ? [{ from: node, to, label }] : [];
    };
    return node.kind === "start"
      ? link(node.next)
      : node.kind === "decision"
        ? [...link(node.yes, labels.yes), ...link(node.no, labels.no)]
        : [];
  });

  const where = (target?: string) => byId.get(target ?? "")?.label ?? "";
  const buttonClass =
    "rounded-md border px-3 py-1 text-sm font-medium focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 focus-visible:outline-none";

  return (
    <figure className="space-y-2">
      <figcaption className="text-sm font-semibold text-slate-900">{title}</figcaption>
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="w-full select-none">
        {edges.map((edge) => {
          const points = edgePoints(edge);
          const on = taken(edge);
          const [ax, ay] = points[0]!;
          const [bx, by] = points.at(-1)!;
          const down = ax === bx;
          return (
            <g key={`${edge.from.id}-${edge.to.id}`} className="motion-safe:transition-colors">
              <polyline
                points={points.map(([x, y]) => `${x},${y}`).join(" ")}
                fill="none"
                strokeWidth={on ? 2.5 : 1.5}
                className={on ? "stroke-blue-600" : "stroke-slate-300"}
              />
              <polygon
                points={arrowHead(points.at(-1)!, down)}
                className={on ? "fill-blue-600" : "fill-slate-300"}
              />
              {edge.label && (
                <text
                  x={down ? ax + 6 : (ax + bx) / 2}
                  y={down ? (ay + by) / 2 + 4 : ay - 6}
                  textAnchor={down ? "start" : "middle"}
                  className={`text-[11px] font-medium ${on ? "fill-blue-700" : "fill-slate-400"}`}
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}
        {nodes.map((node) => {
          const [w, h] = SIZE[node.kind];
          const isCurrent = node === current;
          const visited = path.includes(node);
          const tone = isCurrent
            ? "fill-blue-600 stroke-blue-600"
            : visited
              ? "fill-blue-50 stroke-blue-600"
              : "fill-white stroke-slate-300";
          return (
            <g key={node.id}>
              {node.kind === "decision" ? (
                <polygon
                  points={`${node.x - w / 2},${node.y} ${node.x},${node.y - h / 2} ${node.x + w / 2},${node.y} ${node.x},${node.y + h / 2}`}
                  strokeWidth={1.5}
                  className={tone}
                />
              ) : (
                <rect
                  x={node.x - w / 2}
                  y={node.y - h / 2}
                  width={w}
                  height={h}
                  rx={node.kind === "start" ? h / 2 : 6}
                  strokeWidth={1.5}
                  className={tone}
                />
              )}
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                className={`text-[11px] font-medium ${
                  isCurrent ? "fill-white" : visited ? "fill-slate-900" : "fill-slate-500"
                }`}
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </svg>

      <ol aria-label={labels.steps} className="sr-only">
        {nodes.map((node) => (
          <li key={node.id} aria-current={node === current ? "step" : undefined}>
            {node.kind === "decision"
              ? `${node.label} ${labels.yes}: ${where(node.yes)}, ${labels.no}: ${where(node.no)}`
              : node.kind === "start"
                ? `${node.label} → ${where(node.next)}`
                : node.label}
          </li>
        ))}
      </ol>

      <div className="flex min-h-8 items-center gap-2">
        <p id={`${id}-now`} role="status" className="flex-1 text-sm font-medium text-slate-900">
          {current?.kind === "end" ? describeEnd(current.label) : current?.label}
        </p>
        {current?.kind === "decision" && (
          <div role="group" aria-labelledby={`${id}-now`} className="flex gap-1.5">
            {[true, false].map((answer) => (
              <button
                key={String(answer)}
                type="button"
                ref={answer ? answerRef : undefined}
                onClick={() => {
                  const next = byId.get((answer ? current.yes : current.no) ?? "");
                  if (next?.kind !== "decision") focusNext.current = "restart";
                  setAnswers({ ...answers, [current.id]: answer });
                }}
                className={`${buttonClass} border-blue-600 text-blue-700 hover:bg-blue-50`}
              >
                {answer ? labels.yes : labels.no}
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          disabled={Object.keys(answers).length === 0}
          ref={restartRef}
          onClick={() => {
            focusNext.current = "answer";
            setAnswers({});
          }}
          className={`${buttonClass} border-slate-300 text-slate-700 hover:bg-slate-50 disabled:border-slate-200 disabled:text-slate-300 disabled:hover:bg-transparent`}
        >
          {labels.restart}
        </button>
      </div>
    </figure>
  );
}
