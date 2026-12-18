import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same lanes and steps as SwimlaneDiagramDemo, drawn on the 176×112 stage.
const LANES = ["고객", "꽃집", "배송 기사"];
const STEPS = [
  [0, "주문"],
  [1, "제작"],
  [0, "사진 확인"],
  [1, "포장"],
  [2, "픽업"],
  [2, "배달"],
] as const;
const LEFT = 8;
const TOP = 14;
const HEAD = 26;
const LANE_H = 22;
const COL = (160 - HEAD) / STEPS.length;
const BOX_W = COL - 4;
const BOX_H = 14;
const box = (index: number) => {
  const [lane] = STEPS[index]!;
  const x = LEFT + HEAD + index * COL + 2;
  const y = TOP + lane * LANE_H + (LANE_H - BOX_H) / 2;
  return { x, y, cy: y + BOX_H / 2 };
};

function Screen({ current }: { readonly current: number }) {
  const [lane, label] = STEPS[current]!;
  const previous = STEPS[current - 1];
  const from = previous && previous[0] !== lane ? LANES[previous[0]] : undefined;
  return (
    <>
      <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">꽃다발 당일 배송</p>
      <svg viewBox="0 0 176 112" className="absolute inset-0 size-full">
        {LANES.map((name, index) => (
          <g key={name}>
            <rect
              x={LEFT}
              y={TOP + index * LANE_H}
              width={160}
              height={LANE_H}
              className={index % 2 ? "fill-white" : "fill-slate-50"}
            />
            <line
              x1={LEFT}
              x2={LEFT + 160}
              y1={TOP + (index + 1) * LANE_H}
              y2={TOP + (index + 1) * LANE_H}
              strokeWidth={0.5}
              className="stroke-slate-200"
            />
            <text
              x={LEFT + 2}
              y={TOP + index * LANE_H + LANE_H / 2 + 1.8}
              className={`text-[5px] ${lane === index ? "fill-blue-700 font-semibold" : "fill-slate-600"}`}
            >
              {name}
            </text>
          </g>
        ))}
        {STEPS.slice(1).map((step, offset) => {
          const a = box(offset);
          const b = box(offset + 1);
          const x1 = a.x + BOX_W;
          const x2 = b.x;
          const mid = (x1 + x2) / 2;
          const handoff = STEPS[offset]![0] !== step[0];
          const passed = offset < current;
          const tone = !passed
            ? "fill-slate-300 stroke-slate-300"
            : handoff
              ? "fill-amber-500 stroke-amber-500"
              : "fill-blue-600 stroke-blue-600";
          return (
            <g key={offset} className={tone}>
              <polyline
                points={`${x1},${a.cy} ${mid},${a.cy} ${mid},${b.cy} ${x2 - 1.5},${b.cy}`}
                fill="none"
                strokeWidth={passed ? 0.9 : 0.6}
                strokeDasharray={handoff && !passed ? "1.4 1" : undefined}
              />
              <polygon
                points={`${x2 - 2},${b.cy - 1.4} ${x2 - 2},${b.cy + 1.4} ${x2},${b.cy}`}
                stroke="none"
              />
            </g>
          );
        })}
        {STEPS.map(([, name], index) => {
          const { x, y } = box(index);
          const lines = name.split(" ");
          return (
            <g key={name}>
              <rect
                x={x}
                y={y}
                width={BOX_W}
                height={BOX_H}
                rx={2}
                strokeWidth={0.6}
                className={
                  index === current
                    ? "fill-blue-600 stroke-blue-600"
                    : index < current
                      ? "fill-blue-50 stroke-blue-500"
                      : "fill-white stroke-slate-300"
                }
              />
              <text
                x={x + BOX_W / 2}
                y={y + BOX_H / 2 + 1.8 - (lines.length - 1) * 2.6}
                textAnchor="middle"
                className={`text-[4.8px] font-medium ${
                  index === current
                    ? "fill-white"
                    : index < current
                      ? "fill-slate-900"
                      : "fill-slate-500"
                }`}
              >
                {lines.map((line, nth) => (
                  <tspan key={line} x={x + BOX_W / 2} dy={nth ? 5.2 : 0}>
                    {line}
                  </tspan>
                ))}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="absolute inset-x-[8px] top-[86px] flex items-center gap-[3px] text-[5.5px]">
        <span className="flex-1 text-slate-700">
          {current + 1}/{STEPS.length} · {LANES[lane]} {label}
          {from && (
            <>
              {" · "}
              {from}에서 넘어옴
            </>
          )}
        </span>
        <span
          className={`rounded-[2px] border px-[4px] py-[1px] ${current ? "border-slate-300 text-slate-700" : "border-slate-200 text-slate-300"}`}
        >
          이전
        </span>
        <span
          className={`rounded-[2px] border px-[4px] py-[1px] ${current < STEPS.length - 1 ? "border-slate-300 text-slate-700" : "border-slate-200 text-slate-300"}`}
        >
          다음
        </span>
      </div>
    </>
  );
}

/**
 * Same walk as SwimlaneDiagramDemo: 다음 moves through 주문, 제작, 사진 확인, 포장, 픽업 and
 * 배달; each step lights up in its owner's lane and every hand-off it passes turns amber.
 * Rests on 픽업, just after the 꽃집 hands the bouquet to the 배송 기사.
 */
export function SwimlaneDiagramThumbnail() {
  return (
    <ThumbnailSequence
      rest={4}
      frames={STEPS.map((_, index) => ({
        screen: <Screen current={index} />,
        target: index < STEPS.length - 1 ? ([158, 92] as const) : undefined,
      }))}
    />
  );
}
