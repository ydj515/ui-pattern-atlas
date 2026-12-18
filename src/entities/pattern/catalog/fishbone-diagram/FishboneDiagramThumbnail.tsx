import { ThumbnailSequence } from "@/entities/pattern/catalog/ThumbnailSequence";

// Same café analysis as FishboneDiagramDemo, drawn with the demo's geometry scaled to the stage.
const CATEGORIES = [
  ["사람", ["주말 인원 2명 부족", "신입 교육 미완료"]],
  ["방법", ["배달 주문 먼저 처리", "주문표 손으로 작성"]],
  ["설비", ["그라인더 1대뿐", "주문 알림음 작음"]],
  ["재료", ["오후 우유 품절", "컵 뚜껑 재고 부족"]],
] as const;
const BONES = [
  [150, -1],
  [270, -1],
  [150, 1],
  [270, 1],
] as const;
const SPINE_Y = 88;
const LEFT = 8;
const TOP = 11;
const SCALE = 160 / 380;
const at = (x: number, y: number) => ({ left: LEFT + x * SCALE, top: TOP + y * SCALE });

function Screen({ selected }: { readonly selected: number }) {
  return (
    <>
      <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">망원점 원인 분석</p>
      <svg
        viewBox="0 0 380 176"
        className="absolute"
        style={{ left: LEFT, top: TOP, width: 160, height: 176 * SCALE }}
      >
        <line
          x1={12}
          x2={290}
          y1={SPINE_Y}
          y2={SPINE_Y}
          strokeWidth={4}
          className="stroke-slate-700"
        />
        {CATEGORIES.map(([label, causes], index) => {
          const [x, sign] = BONES[index]!;
          const endX = x - 40;
          const endY = SPINE_Y + sign * 62;
          const on = index === selected;
          return (
            <g key={label}>
              <line
                x1={x}
                y1={SPINE_Y}
                x2={endX}
                y2={endY}
                strokeWidth={on ? 4 : 2.5}
                className={on ? "stroke-rose-600" : "stroke-slate-400"}
              />
              {on &&
                causes.map((cause, nth) => {
                  const t = sign < 0 ? (nth + 1) / 3 : 1 - (nth + 1) / 3;
                  const rx = endX + (x - endX) * t;
                  const ry = endY + (SPINE_Y - endY) * t;
                  return (
                    <g key={cause}>
                      <line
                        x1={rx}
                        y1={ry}
                        x2={rx - 20}
                        y2={ry}
                        strokeWidth={2.5}
                        className="stroke-rose-400"
                      />
                      <text
                        x={rx - 24}
                        y={ry + 4}
                        textAnchor="end"
                        className="fill-slate-800 text-[12px]"
                      >
                        {cause}
                      </text>
                    </g>
                  );
                })}
            </g>
          );
        })}
      </svg>
      <span
        className="absolute flex w-[34px] -translate-y-1/2 flex-col items-center justify-center rounded-[3px] bg-rose-600 px-[2px] py-[2px] text-center text-[5.5px] leading-[1.25] font-semibold text-white"
        style={at(296, SPINE_Y)}
      >
        <span className="whitespace-nowrap">주말 픽업</span>
        <span className="whitespace-nowrap">대기 25분</span>
      </span>
      {CATEGORIES.map(([label], index) => {
        const [x, sign] = BONES[index]!;
        return (
          <span
            key={label}
            className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-[2px] border px-[3px] text-[5.5px] leading-[8px] font-semibold ${
              index === selected
                ? "border-rose-600 bg-rose-600 text-white"
                : "border-slate-300 bg-white text-slate-700"
            }`}
            style={at(x - 40, SPINE_Y + sign * 71)}
          >
            {label}
          </span>
        );
      })}
      <ul className="absolute inset-x-[8px] top-[88px] list-disc rounded-[3px] bg-slate-50 py-[2px] pl-[10px] text-[5.5px] leading-[1.35] text-slate-700 marker:text-rose-500">
        {CATEGORIES[selected]![1].map((cause) => (
          <li key={cause}>{cause}</li>
        ))}
      </ul>
    </>
  );
}

/**
 * Same moves as FishboneDiagramDemo: choosing 설비, then 방법, then 사람 draws that bone's causes
 * as ribs and lists them under the fish. Rests on 설비.
 */
export function FishboneDiagramThumbnail() {
  return (
    <ThumbnailSequence
      rest={1}
      frames={[
        { screen: <Screen selected={0} />, target: [55, 79] },
        { screen: <Screen selected={2} />, target: [105, 19] },
        { screen: <Screen selected={1} />, target: [55, 19] },
      ]}
    />
  );
}
