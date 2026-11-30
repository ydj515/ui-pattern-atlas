import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// [label, open, high, low, close]
const CANDLES = [
  ["12/1", 51200, 52400, 50800, 52100],
  ["12/2", 52100, 52600, 51300, 51500],
  ["12/3", 51500, 53200, 51400, 53000],
  ["12/4", 53000, 53800, 52500, 52700],
  ["12/7", 52700, 54500, 52600, 54200],
  ["12/8", 54200, 54400, 53100, 53300],
  ["12/9", 53300, 53600, 52200, 52400],
  ["12/10", 52400, 53900, 52300, 53700],
  ["12/11", 53700, 55200, 53500, 55000],
  ["12/14", 55000, 55600, 54300, 54600],
] as const;
// Plot from x 26, 14.4px a day; prices 50,800–55,600 over y 14–74.
const STEP = 14.4;
const x = (index: number) => 26 + STEP * (index + 0.5);
const y = (value: number) => 14 + ((55600 - value) / 4800) * 60;

function Candles({ rise, fall, motion }: { rise: string; fall: string; motion: string }) {
  return (
    <svg
      viewBox="0 0 176 112"
      className={`thumb-anim ${motion} absolute inset-0 size-full`}
      aria-hidden="true"
    >
      {CANDLES.map(([label, open, high, low, close], index) => {
        const up = close >= open;
        const top = y(Math.max(open, close));
        return (
          <g key={label} className={up ? rise : fall}>
            <line x1={x(index)} x2={x(index)} y1={y(high)} y2={y(low)} strokeWidth={0.8} />
            <rect
              x={x(index) - 4}
              y={top}
              width={8}
              height={Math.max(y(Math.min(open, close)) - top, 0.8)}
              strokeWidth={0.8}
              className={up ? "fill-white" : ""}
            />
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Same flow as CandlestickChartDemo: the pointer reads 12/7 (상승 +2.8%) and then 12/8
 * (하락 -1.7%) with all four prices, then 해외 색 기준 turns rising candles green and falling
 * ones red. Rising candles stay hollow either way. Base frame: 12/7 read in Korean colours.
 */
export function CandlestickChartThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-candle absolute inset-0">
        <p className="absolute top-[2px] left-[8px] text-[6.5px] font-semibold">한강전자 일봉</p>
        {[55600, 53200, 50800].map((value) => (
          <span
            key={value}
            className="absolute right-[152px] text-[4px] leading-none text-slate-500 tabular-nums"
            style={{ top: y(value) - 2 }}
          >
            {value.toLocaleString("ko-KR")}
          </span>
        ))}
        {[4, 5].map((index) => (
          <span
            key={index}
            className={`thumb-anim thumb-candle-col${index} absolute bg-slate-100 ${index === 4 ? "" : "opacity-0"}`}
            style={{ left: 26 + STEP * index, top: 14, width: STEP, height: 60 }}
          />
        ))}
        <Candles
          rise="fill-red-500 stroke-red-500"
          fall="fill-blue-600 stroke-blue-600"
          motion="thumb-candle-kr"
        />
        <Candles
          rise="fill-emerald-600 stroke-emerald-600"
          fall="fill-red-500 stroke-red-500"
          motion="thumb-candle-global opacity-0"
        />
        {CANDLES.map(([label], index) =>
          index % 2 === 0 ? (
            <span
              key={label}
              className="absolute top-[76px] -translate-x-1/2 text-[4px] text-slate-500 tabular-nums"
              style={{ left: x(index) }}
            >
              {label}
            </span>
          ) : null,
        )}
        <p className="thumb-anim thumb-candle-read4 absolute top-[83px] left-[8px] w-[160px] text-[5px] leading-[6.5px] text-slate-700 tabular-nums">
          12/7 · 상승 +2.8% · 시가 52,700 고가 54,500 저가 52,600 종가 54,200
        </p>
        <p className="thumb-anim thumb-candle-read5 absolute top-[83px] left-[8px] w-[160px] text-[5px] leading-[6.5px] text-slate-700 tabular-nums opacity-0">
          12/8 · 하락 -1.7% · 시가 54,200 고가 54,400 저가 53,100 종가 53,300
        </p>
        <span className="absolute top-[99px] left-[8px] size-[5px] rounded-[1px] border border-slate-400" />
        <span className="thumb-anim thumb-candle-global absolute top-[99px] left-[8px] grid size-[5px] place-items-center rounded-[1px] bg-blue-600 text-[4px] leading-none text-white opacity-0">
          ✓
        </span>
        <p className="absolute top-[98px] left-[16px] text-[5px] text-slate-700">
          해외 색 기준 (상승 초록)
        </p>

        <ThumbCursor motion="thumb-candle-cursor" />
      </div>
    </ThumbStage>
  );
}
