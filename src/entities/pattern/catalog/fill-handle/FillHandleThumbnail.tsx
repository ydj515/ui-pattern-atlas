import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

const COLUMNS = ["1주", "2주", "3주", "4주", "5주"];
// Cells are 24px wide from x 44, the data row runs y 38–58.
const cellX = (index: number) => 44 + index * 24;
const CELL_TEXT = "absolute top-[38px] w-[24px] text-center text-[7px] leading-[20px] tabular-nums";

function Range({
  from,
  to,
  motion,
  dashed = false,
}: {
  from: number;
  to: number;
  motion: string;
  dashed?: boolean;
}) {
  return (
    <span
      className={`thumb-anim ${motion} absolute top-[38px] h-[20px] ${dashed ? "border border-l-0 border-dashed border-blue-500" : "border-[1.5px] border-blue-600 bg-blue-50"}`}
      style={{ left: cellX(from), width: (to - from + 1) * 24 }}
    />
  );
}

/**
 * Same flow as FillHandleDemo: drag the corner handle of the 2, 4 selection to the 5th week;
 * the dashed preview grows cell by cell with grey 6, 8, 10, and releasing fills them.
 * Base frame: the filled row.
 */
export function FillHandleThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-fill absolute inset-0">
        <p className="absolute top-[5px] left-[8px] text-[7.5px] font-semibold">주간 입고 계획</p>
        {COLUMNS.map((column, index) => (
          <span
            key={column}
            className="absolute top-[29px] w-[24px] text-center text-[5.5px] text-slate-500"
            style={{ left: cellX(index) }}
          >
            {column}
          </span>
        ))}
        <span className="absolute top-[38px] left-[8px] text-[5.5px] leading-[20px] font-medium text-slate-600">
          입고(박스)
        </span>
        {COLUMNS.map((column, index) => (
          <span
            key={column}
            className="absolute top-[38px] h-[20px] w-[24px] border border-slate-200"
            style={{ left: cellX(index) }}
          />
        ))}

        <Range from={0} to={1} motion="thumb-fill-sel01 opacity-0" />
        <Range from={0} to={4} motion="thumb-fill-sel04" />
        <Range from={2} to={2} motion="thumb-fill-d2 opacity-0" dashed />
        <Range from={2} to={3} motion="thumb-fill-d3 opacity-0" dashed />
        <Range from={2} to={4} motion="thumb-fill-d4 opacity-0" dashed />

        <span className={CELL_TEXT} style={{ left: cellX(0) }}>
          2
        </span>
        <span className={CELL_TEXT} style={{ left: cellX(1) }}>
          4
        </span>
        {[6, 8, 10].map((value, offset) => (
          <span key={value}>
            <span
              className={`thumb-anim thumb-fill-g${offset + 2} ${CELL_TEXT} text-slate-400 opacity-0`}
              style={{ left: cellX(offset + 2) }}
            >
              {value}
            </span>
            <span
              className={`thumb-anim thumb-fill-v ${CELL_TEXT}`}
              style={{ left: cellX(offset + 2) }}
            >
              {value}
            </span>
          </span>
        ))}

        <span className="thumb-anim thumb-fill-h01 absolute top-[56px] left-[90px] size-[4px] border-[0.5px] border-white bg-blue-600 opacity-0" />
        <span className="thumb-anim thumb-fill-h04 absolute top-[56px] left-[162px] size-[4px] border-[0.5px] border-white bg-blue-600" />

        <p className="absolute top-[66px] left-[8px] text-[6px] text-slate-500">
          <span className="thumb-anim thumb-fill-idle absolute whitespace-nowrap opacity-0">
            모서리 핸들을 끌어 이어서 채우세요
          </span>
          <span className="thumb-anim thumb-fill-done absolute whitespace-nowrap">
            3칸에 6, 8, 10 채움
          </span>
        </p>

        <ThumbCursor motion="thumb-fill-cursor" />
      </div>
    </ThumbStage>
  );
}
