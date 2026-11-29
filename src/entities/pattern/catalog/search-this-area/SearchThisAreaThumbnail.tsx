import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// The demo's 640×150 map at 0.5333 (its 300px view fills the 160px frame).
const K = 160 / 300;
const FIRST = [
  { price: "9.8만", x: 60, y: 45 },
  { price: "6.4만", x: 150, y: 70 },
  { price: "8.7만", x: 215, y: 40 },
  { price: "7.5만", x: 110, y: 105 },
];
const SECOND = [
  { price: "11.2만", x: 330, y: 50 },
  { price: "9.5만", x: 410, y: 85 },
  { price: "13만", x: 480, y: 40 },
  { price: "5.8만", x: 530, y: 100 },
  { price: "8.1만", x: 370, y: 120 },
];

function Pins({ pins, motion }: { pins: typeof FIRST; motion: string }) {
  return (
    <span className={`thumb-anim ${motion} absolute inset-0`}>
      {pins.map((pin) => (
        <span
          key={pin.price}
          className="absolute -translate-x-1/2 -translate-y-full rounded-full bg-slate-900 px-[3px] text-[5px] leading-[8px] font-semibold whitespace-nowrap text-white"
          style={{ left: pin.x * K, top: pin.y * K }}
        >
          {pin.price}
        </span>
      ))}
    </span>
  );
}

/**
 * Same flow as SearchThisAreaDemo: drag the map from 성수동 towards 서울숲; the old price pins
 * move with it until 이 지역 검색 is pressed, then pins, count and list switch to the new area
 * together. Base frame (motion off): the first search.
 */
export function SearchThisAreaThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-area absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[7px] font-semibold">숙소 지도</p>
        <div className="absolute top-[14px] left-[8px] h-[80px] w-[160px] overflow-hidden rounded-md bg-emerald-50">
          <div className="thumb-anim thumb-area-world absolute top-0 left-0 h-[80px] w-[341px]">
            <svg viewBox="0 0 640 150" className="absolute inset-0 size-full">
              <path d="M0 80 L640 60" className="stroke-white" strokeWidth={10} />
              <path d="M180 0 L200 150 M440 0 L420 150" className="stroke-white" strokeWidth={6} />
              <path d="M560 0 L640 40" className="stroke-sky-200" strokeWidth={14} />
              <text x={90} y={140} className="fill-emerald-700/60 text-[13px] font-semibold">
                성수동
              </text>
              <text x={455} y={140} className="fill-emerald-700/60 text-[13px] font-semibold">
                서울숲
              </text>
            </svg>
            <Pins pins={FIRST} motion="thumb-area-before" />
            <Pins pins={SECOND} motion="thumb-area-after opacity-0" />
          </div>
          <span className="thumb-anim thumb-area-button absolute top-[4px] left-1/2 -translate-x-1/2 rounded-full bg-white px-[5px] text-[5.5px] leading-[10px] font-semibold whitespace-nowrap shadow ring-1 ring-slate-200 opacity-0">
            ↻ 이 지역 검색
          </span>
        </div>

        <p className="absolute top-[96px] left-[8px] text-[5.5px] font-medium text-slate-700">
          <span className="thumb-anim thumb-area-before absolute whitespace-nowrap">
            이 지역 숙소 4개
          </span>
          <span className="thumb-anim thumb-area-after absolute whitespace-nowrap opacity-0">
            이 지역 숙소 5개
          </span>
        </p>
        <p className="absolute top-[104px] right-[8px] left-[8px] text-[5.5px] text-slate-700">
          <span className="thumb-anim thumb-area-before absolute inset-x-0 flex justify-between">
            <span>성수 스테이</span>
            <span>9.8만</span>
          </span>
          <span className="thumb-anim thumb-area-after absolute inset-x-0 flex justify-between opacity-0">
            <span>서울숲 하우스</span>
            <span>11.2만</span>
          </span>
        </p>

        <ThumbCursor motion="thumb-area-cursor" />
      </div>
    </ThumbStage>
  );
}
