import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// [name without 구, column, row, orders in thousands]
const DISTRICTS = [
  ["은평", 2, 0, 31],
  ["강북", 4, 0, 22],
  ["도봉", 5, 0, 18],
  ["노원", 6, 0, 34],
  ["서대문", 2, 1, 26],
  ["종로", 3, 1, 15],
  ["성북", 4, 1, 29],
  ["동대문", 5, 1, 27],
  ["중랑", 6, 1, 24],
  ["강서", 0, 2, 44],
  ["마포", 2, 2, 47],
  ["중", 3, 2, 19],
  ["성동", 4, 2, 33],
  ["광진", 5, 2, 36],
  ["강동", 6, 2, 38],
  ["양천", 0, 3, 35],
  ["영등포", 1, 3, 45],
  ["동작", 2, 3, 32],
  ["용산", 3, 3, 25],
  ["구로", 0, 4, 30],
  ["금천", 1, 4, null],
  ["관악", 2, 4, 41],
  ["서초", 3, 4, 52],
  ["강남", 4, 4, 58],
  ["송파", 5, 4, 55],
] as const;
const STEPS = ["bg-sky-100", "bg-sky-200", "bg-sky-400", "bg-sky-600", "bg-sky-800"];
const LEGEND = ["0–20천", "20–30천", "30–40천", "40–50천", "50천 이상"];
const stepOf = (value: number) => [20, 30, 40, 50].filter((limit) => value >= limit).length;
// 13px tiles, 1.5px apart, from (38, 13).
const tileX = (col: number) => 38 + col * 14.5;
const tileY = (row: number) => 13 + row * 14.5;
const HATCH = "bg-[repeating-linear-gradient(45deg,#f1f5f9_0_2px,#cbd5e1_2px_2.6px)]";

/**
 * Same flow as ChoroplethMapDemo: the pointer rests on 강남 and the readout gives
 * 강남구 · 58천 건 · 50천 이상 구간; pressing the 50천 이상 legend step leaves only 서초,
 * 강남 and 송파 in colour. 금천 has no data and stays hatched. Base frame: 강남 read out.
 */
export function ChoroplethMapThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-choro absolute inset-0">
        <p className="absolute top-[2px] left-[8px] text-[6.5px] font-semibold">
          구별 배달 주문 (11월)
        </p>
        {DISTRICTS.map(([name, col, row, value]) => {
          const step = value === null ? null : stepOf(value);
          return (
            <span
              key={name}
              className={`absolute grid size-[13px] place-items-center rounded-[1.5px] text-[3.5px] leading-none ${
                step === null
                  ? `${HATCH} text-slate-600`
                  : `${STEPS[step]} ${step > 2 ? "text-white" : "text-slate-800"}`
              }`}
              style={{ left: tileX(col), top: tileY(row) }}
            >
              {name}
              {step !== 4 ? (
                <span className="thumb-anim thumb-choro-dim absolute inset-0 rounded-[1.5px] bg-white/75 opacity-0" />
              ) : null}
            </span>
          );
        })}
        <span
          className="thumb-anim thumb-choro-hover absolute size-[15px] rounded-[2px] border border-slate-900"
          style={{ left: tileX(4) - 1, top: tileY(4) - 1 }}
        />
        <p className="thumb-anim thumb-choro-hover absolute top-[87px] left-0 w-full text-center text-[5px] text-slate-700 tabular-nums">
          강남구 · 58천 건 · 50천 이상 구간
        </p>
        {LEGEND.map((label, index) => (
          <span
            key={label}
            className="absolute top-[97px] flex items-center gap-[1.5px] text-[4px] leading-[7px] text-slate-600 tabular-nums"
            style={{ left: 12 + index * 26 }}
          >
            <span className={`size-[4px] rounded-[0.5px] ${STEPS[index]}`} />
            {label}
          </span>
        ))}
        <span className="thumb-anim thumb-choro-pressed absolute top-[96px] left-[114px] h-[9px] w-[27px] rounded-[1.5px] border border-slate-900 opacity-0" />
        <span className="absolute top-[97px] left-[144px] flex items-center gap-[1.5px] text-[4px] leading-[7px] text-slate-600">
          <span className={`size-[4px] rounded-[0.5px] ${HATCH}`} />
          자료 없음
        </span>

        <ThumbCursor motion="thumb-choro-cursor" />
      </div>
    </ThumbStage>
  );
}
