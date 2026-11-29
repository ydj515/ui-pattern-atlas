import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const ROWS = ["A", "B", "C", "D", "E"];
const BOOKED = ["A1", "A2", "A7", "B4", "B5", "C1", "C2", "C8", "D5", "D6", "E4", "E5"];
// Seat n of a row sits at x = 47 + (n - 1) * 11, plus 6px after the aisle; rows are 11px apart.
const seatX = (seat: number) => 47 + (seat - 1) * 11 + (seat > 4 ? 6 : 0);
const rowY = (row: number) => 24 + row * 11;

function Summary({ seats, people, price }: { seats: string; people: number; price: string }) {
  return (
    <>
      <span>
        선택 좌석 <b className="font-semibold text-slate-900">{seats}</b>
      </span>
      <span className="tabular-nums">
        {people}명 · {price}원
      </span>
    </>
  );
}

/**
 * Same flow as SeatMapDemo: pick C4, then C5 beside it, then cancel C4; the summary under
 * the map follows each click. Sold seats show × in place of the number. Base frame: only C5.
 */
export function SeatMapThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-seat absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">
          12월 12일 19:30 · 2관
        </p>
        <span className="absolute top-[13px] left-[48px] h-[2px] w-[80px] rounded-full bg-slate-300" />
        <p className="absolute top-[15px] left-0 w-full text-center text-[4.5px] text-slate-500">
          스크린
        </p>

        {ROWS.map((row, rowIndex) => (
          <div key={row}>
            <span
              className="absolute w-[8px] text-center text-[5px] leading-[9px] text-slate-400"
              style={{ left: 37, top: rowY(rowIndex) }}
            >
              {row}
            </span>
            {Array.from({ length: 8 }, (_, index) => {
              const seat = index + 1;
              const isBooked = BOOKED.includes(`${row}${seat}`);
              return (
                <span
                  key={seat}
                  className={`absolute grid size-[9px] place-items-center rounded-t-[2px] rounded-b-[1px] border text-[5px] leading-none ${isBooked ? "border-slate-200 bg-slate-100 text-slate-400" : "border-slate-300 bg-white text-slate-600"}`}
                  style={{ left: seatX(seat), top: rowY(rowIndex) }}
                >
                  {isBooked ? "×" : seat}
                </span>
              );
            })}
          </div>
        ))}
        <span
          className="thumb-anim thumb-seat-c4 absolute grid size-[9px] place-items-center rounded-t-[2px] rounded-b-[1px] bg-slate-900 text-[5px] leading-none font-semibold text-white opacity-0"
          style={{ left: seatX(4), top: rowY(2) }}
        >
          4
        </span>
        <span
          className="thumb-anim thumb-seat-c5 absolute grid size-[9px] place-items-center rounded-t-[2px] rounded-b-[1px] bg-slate-900 text-[5px] leading-none font-semibold text-white"
          style={{ left: seatX(5), top: rowY(2) }}
        >
          5
        </span>

        <p className="absolute top-[81px] left-0 flex w-full justify-center gap-[7px] text-[4.5px] text-slate-500">
          <span className="flex items-center gap-[2px]">
            <span className="size-[5px] rounded-[1px] border border-slate-300" />
            선택 가능
          </span>
          <span className="flex items-center gap-[2px]">
            <span className="size-[5px] rounded-[1px] bg-slate-900" />
            선택함
          </span>
          <span className="flex items-center gap-[2px]">
            <span className="grid size-[5px] place-items-center rounded-[1px] bg-slate-100 text-[4px] leading-none">
              ×
            </span>
            예매됨
          </span>
        </p>

        <div className="absolute top-[91px] right-[8px] left-[8px] h-[16px] border-t border-slate-100 text-[6px] text-slate-700">
          <p className="thumb-anim thumb-seat-s0 absolute inset-x-0 top-[5px] text-slate-500 opacity-0">
            좌석을 골라 주세요
          </p>
          <p className="thumb-anim thumb-seat-s1 absolute inset-x-0 top-[5px] flex justify-between opacity-0">
            <Summary seats="C4" people={1} price="14,000" />
          </p>
          <p className="thumb-anim thumb-seat-s2 absolute inset-x-0 top-[5px] flex justify-between opacity-0">
            <Summary seats="C4, C5" people={2} price="28,000" />
          </p>
          <p className="thumb-anim thumb-seat-s3 absolute inset-x-0 top-[5px] flex justify-between">
            <Summary seats="C5" people={1} price="14,000" />
          </p>
        </div>

        <ThumbCursor motion="thumb-seat-cursor" />
      </div>
    </ThumbStage>
  );
}
