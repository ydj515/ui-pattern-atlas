import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// SankeyDiagramDemo's orders laid out on a 160×68 stage (scale 0.0674 px per order):
// [label, orders, x, y, height, label side].
const NODES = [
  ["자체 앱", 240, 24, 0, 16.2, "left"],
  ["배달앱", 220, 24, 21.2, 14.8, "left"],
  ["키오스크", 400, 24, 41, 27, "left"],
  ["픽업", 330, 79, 0, 22.3, "right"],
  ["배달", 280, 79, 27.3, 18.9, "right"],
  ["매장 식사", 250, 79, 51.1, 16.9, "right"],
  ["완료", 824, 134, 2.5, 55.6, "right"],
  ["취소", 36, 134, 63.1, 2.4, "right"],
] as const;
// [from, to, y at the source, y at the target, width]; bands leave at x 28 or 83.
const BANDS = [
  ["자체 앱", "픽업", 6.1, 6.1, 12.1],
  ["자체 앱", "배달", 14.2, 29.3, 4],
  ["배달앱", "배달", 28.6, 38.7, 14.8],
  ["키오스크", "픽업", 46.1, 17.2, 10.1],
  ["키오스크", "매장 식사", 59.6, 59.6, 16.9],
  ["픽업", "완료", 10.9, 13.4, 21.7],
  ["픽업", "취소", 22, 63.3, 0.6],
  ["배달", "완료", 35.8, 32.8, 17.1],
  ["배달", "취소", 45.3, 64.5, 1.8],
  ["매장 식사", "완료", 59.5, 49.7, 16.7],
  ["매장 식사", "취소", 67.9, 65.4, 0.6],
] as const;

function Bands({ lit }: { readonly lit?: (from: string, to: string) => boolean }) {
  return (
    <svg viewBox="0 0 160 68" className="absolute top-[15px] left-[8px] h-[68px] w-[160px]">
      {BANDS.map(([from, to, y0, y1, width]) => {
        const x0 = from === "픽업" || from === "배달" || from === "매장 식사" ? 83 : 28;
        const x1 = x0 === 28 ? 79 : 134;
        const middle = (x0 + x1) / 2;
        const tone = !lit
          ? "stroke-blue-400/40"
          : lit(from, to)
            ? "stroke-blue-500/80"
            : "stroke-slate-300/30";
        return (
          <path
            key={`${from}-${to}`}
            d={`M${x0},${y0}C${middle},${y0} ${middle},${y1} ${x1},${y1}`}
            fill="none"
            strokeWidth={Math.max(width, 0.8)}
            className={tone}
          />
        );
      })}
    </svg>
  );
}

/**
 * Same flows as SankeyDiagramDemo: pointing at 배달 lights its bands and writes out what comes
 * in and goes out; pointing at the 배달 → 취소 band writes out that one flow. Base frame is the
 * 배달 node.
 */
export function SankeyDiagramThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-sankey-diagram contents">
        <p className="absolute top-[4px] left-[8px] text-[6.5px] leading-[8px] font-semibold">
          이번 주 성수 주문 흐름
        </p>
        <div className="thumb-anim thumb-snk-idle absolute inset-0 opacity-0">
          <Bands />
        </div>
        <div className="thumb-anim thumb-snk-node absolute inset-0">
          <Bands lit={(from, to) => from === "배달" || to === "배달"} />
        </div>
        <div className="thumb-anim thumb-snk-link absolute inset-0 opacity-0">
          <Bands lit={(from, to) => from === "배달" && to === "취소"} />
        </div>
        <svg
          viewBox="0 0 160 68"
          className="absolute top-[15px] left-[8px] h-[68px] w-[160px] overflow-visible"
        >
          {NODES.map(([label, orders, x, y, height, side]) => {
            const tx = side === "left" ? x - 3 : x + 7;
            const cy = y + height / 2;
            return (
              <g key={label}>
                <rect
                  x={x}
                  y={y}
                  width={4}
                  height={Math.max(height, 1.5)}
                  rx={1}
                  className="fill-blue-600"
                />
                <text
                  x={tx}
                  y={cy - 0.5}
                  textAnchor={side === "left" ? "end" : "start"}
                  className="fill-slate-900 stroke-white text-[5px] font-medium [paint-order:stroke]"
                  strokeWidth={x === 79 ? 1.5 : 0}
                >
                  {label}
                  <tspan x={tx} dy={5.5} className="fill-slate-500 font-normal">
                    {orders}건
                  </tspan>
                </text>
              </g>
            );
          })}
        </svg>

        <p className="thumb-anim thumb-snk-idle absolute top-[89px] right-[8px] left-[8px] text-[5.5px] leading-[7.5px] text-slate-700 opacity-0">
          주문 860건 중 취소 36건
        </p>
        <p className="thumb-anim thumb-snk-node absolute top-[89px] right-[8px] left-[8px] text-[5.5px] leading-[7.5px] text-slate-700">
          배달 280건 · 들어옴 자체 앱 60건, 배달앱 220건 · 나감 완료 254건, 취소 26건
        </p>
        <p className="thumb-anim thumb-snk-link absolute top-[89px] right-[8px] left-[8px] text-[5.5px] leading-[7.5px] text-slate-700 opacity-0">
          배달 → 취소 26건 · 배달 주문의 9%
        </p>

        <ThumbCursor motion="thumb-snk-cursor" />
      </div>
    </ThumbStage>
  );
}
