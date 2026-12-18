import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same refund rules as FlowchartDemo, redrawn on the 176×112 stage.
const NODES = {
  request: { kind: "start", label: "환불 요청 접수", x: 46, y: 21 },
  days: { kind: "decision", label: "구매 7일 이내인가요?", x: 46, y: 40 },
  exchange: { kind: "end", label: "교환만 안내", x: 136, y: 40 },
  opened: { kind: "decision", label: "포장을 뜯었나요?", x: 46, y: 61 },
  fee: { kind: "end", label: "배송비 차감 후 환불", x: 136, y: 61 },
  full: { kind: "end", label: "전액 환불", x: 46, y: 80 },
} as const;
type NodeId = keyof typeof NODES;
const EDGES: readonly (readonly [NodeId, NodeId, string?])[] = [
  ["request", "days"],
  ["days", "opened", "예"],
  ["days", "exchange", "아니오"],
  ["opened", "fee", "예"],
  ["opened", "full", "아니오"],
];
const SIZE = { start: [62, 10], decision: [82, 15], end: [62, 10] } as const;

function Screen({ path }: { readonly path: readonly NodeId[] }) {
  const current = NODES[path.at(-1)!];
  const done = current.kind === "end";
  return (
    <>
      <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">환불 요청 처리</p>
      <svg viewBox="0 0 176 112" className="absolute inset-0 size-full">
        {EDGES.map(([from, to, label]) => {
          const a = NODES[from];
          const b = NODES[to];
          const on = path.indexOf(to) === path.indexOf(from) + 1 && path.includes(from);
          const down = a.x === b.x;
          const [x1, y1] = down ? [a.x, a.y + SIZE[a.kind][1] / 2] : [a.x + 41, a.y];
          const [x2, y2] = down ? [b.x, b.y - SIZE[b.kind][1] / 2] : [b.x - 31, b.y];
          return (
            <g
              key={to}
              className={on ? "fill-blue-600 stroke-blue-600" : "fill-slate-300 stroke-slate-300"}
            >
              <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={on ? 1 : 0.6} />
              <polygon
                points={
                  down
                    ? `${x2 - 1.6},${y2 - 2.6} ${x2 + 1.6},${y2 - 2.6} ${x2},${y2}`
                    : `${x2 - 2.6},${y2 - 1.6} ${x2 - 2.6},${y2 + 1.6} ${x2},${y2}`
                }
                stroke="none"
              />
              {label && (
                <text
                  x={down ? x1 + 2 : (x1 + x2) / 2}
                  y={down ? (y1 + y2) / 2 + 1.8 : y1 - 2}
                  textAnchor={down ? "start" : "middle"}
                  stroke="none"
                  className={`text-[4.5px] font-medium ${on ? "fill-blue-700" : "fill-slate-400"}`}
                >
                  {label}
                </text>
              )}
            </g>
          );
        })}
        {(Object.keys(NODES) as NodeId[]).map((id) => {
          const { kind, label, x, y } = NODES[id];
          const [w, h] = SIZE[kind];
          const tone =
            id === path.at(-1)
              ? "fill-blue-600 stroke-blue-600"
              : path.includes(id)
                ? "fill-blue-50 stroke-blue-600"
                : "fill-white stroke-slate-300";
          return (
            <g key={id}>
              {kind === "decision" ? (
                <polygon
                  points={`${x - w / 2},${y} ${x},${y - h / 2} ${x + w / 2},${y} ${x},${y + h / 2}`}
                  strokeWidth={0.6}
                  className={tone}
                />
              ) : (
                <rect
                  x={x - w / 2}
                  y={y - h / 2}
                  width={w}
                  height={h}
                  rx={kind === "start" ? h / 2 : 2}
                  strokeWidth={0.6}
                  className={tone}
                />
              )}
              <text
                x={x}
                y={y + 1.7}
                textAnchor="middle"
                className={`text-[5px] font-medium ${
                  id === path.at(-1)
                    ? "fill-white"
                    : path.includes(id)
                      ? "fill-slate-900"
                      : "fill-slate-500"
                }`}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-x-[8px] top-[92px] flex items-center gap-[3px] text-[5.5px]">
        <span className="flex-1 font-medium">
          {done ? `결과: ${current.label}` : current.label}
        </span>
        {!done && (
          <>
            <span className="rounded-[2px] border border-blue-600 px-[4px] py-[1px] text-blue-700">
              예
            </span>
            <span className="rounded-[2px] border border-blue-600 px-[4px] py-[1px] text-blue-700">
              아니오
            </span>
          </>
        )}
        <span
          className={`rounded-[2px] border px-[4px] py-[1px] ${
            path.length > 2 ? "border-slate-300 text-slate-700" : "border-slate-200 text-slate-300"
          }`}
        >
          처음부터
        </span>
      </div>
    </>
  );
}

/**
 * Same walk as FlowchartDemo: 예 to 구매 7일 이내인가요?, 아니오 to 포장을 뜯었나요?, and the path
 * lights up to 전액 환불; 처음부터 clears it. Rests on the finished path.
 */
export function FlowchartThumbnail() {
  return (
    <ThumbnailSequence
      rest={2}
      frames={[
        { screen: <Screen path={["request", "days"]} />, target: [102, 98] },
        { screen: <Screen path={["request", "days", "opened"]} />, target: [124, 98] },
        { screen: <Screen path={["request", "days", "opened", "full"]} />, target: [153, 98] },
      ]}
    />
  );
}
