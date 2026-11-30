import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Track from x 36, 6.7px a day over 20 days; rows 10px tall from y 18, 14px apart.
const DAY = 6.7;
const dayX = (day: number) => 36 + day * DAY;
const rowY = (index: number) => 18 + index * 14;
const ROWS = ["기획", "디자인", "개발", "QA"];
const BAR = "absolute h-[6px] rounded-[1.5px]";

/**
 * Same flow as GanttChartDemo: 디자인 (12/4–12/7) is dragged two days longer by its end
 * handle; 개발 and QA, linked after it, move two days later and turn amber, and the status
 * says they moved and that the plan now ends on 12월 18일. Base frame: after the drag.
 */
export function GanttChartThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-gantt absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">앱 출시 일정</p>
        {[0, 5, 10, 15].map((day) => (
          <span
            key={day}
            className="absolute top-[11px] text-[4px] text-slate-500 tabular-nums"
            style={{ left: dayX(day) }}
          >
            12/{day + 1}
          </span>
        ))}
        {ROWS.map((name, index) => (
          <div key={name}>
            <span
              className="absolute left-[8px] text-[5px] leading-[10px] text-slate-700"
              style={{ top: rowY(index) }}
            >
              {name}
            </span>
            <span
              className="absolute left-[36px] h-[10px] w-[134px] rounded-[1.5px] bg-slate-50"
              style={{
                top: rowY(index),
                backgroundImage: "linear-gradient(90deg, #e2e8f0 1px, transparent 1px)",
                backgroundSize: `${DAY * 5}px 100%`,
              }}
            />
          </div>
        ))}

        <span
          className={`${BAR} bg-blue-600`}
          style={{ top: rowY(0) + 2, left: dayX(0), width: 3 * DAY }}
        />
        {/* 디자인 grows from its left edge: 4 days to 6. */}
        <span
          className={`thumb-anim thumb-gantt-grow ${BAR} origin-left bg-blue-600`}
          style={{ top: rowY(1) + 2, left: dayX(3), width: 4 * DAY, transform: "scaleX(1.5)" }}
        />
        <span
          className="thumb-anim thumb-gantt-push absolute h-[6px] w-[2px] rounded-[1px] bg-white/80"
          style={{ top: rowY(1) + 2, left: dayX(7) - 3, transform: `translateX(${2 * DAY}px)` }}
        />
        {[
          { row: 2, start: 7, days: 6 },
          { row: 3, start: 13, days: 3 },
        ].map(({ row, start, days }) => (
          <span
            key={row}
            className="thumb-anim thumb-gantt-push absolute"
            style={{
              top: rowY(row) + 2,
              left: dayX(start),
              transform: `translateX(${2 * DAY}px)`,
            }}
          >
            <span className={`${BAR} bg-blue-600`} style={{ width: days * DAY }} />
            <span
              className={`thumb-anim thumb-gantt-late ${BAR} bg-amber-500`}
              style={{ width: days * DAY }}
            />
          </span>
        ))}

        <p className="thumb-anim thumb-gantt-before absolute top-[76px] left-[8px] text-[5.5px] text-slate-700 opacity-0">
          12월 16일 끝 · 막대 끝을 끌어 기간을 바꾸세요
        </p>
        <p className="thumb-anim thumb-gantt-after absolute top-[76px] left-[8px] text-[5.5px] text-slate-700">
          개발 2일, QA 2일 밀림 · 12월 18일 끝
        </p>
        <p className="absolute top-[90px] left-[8px] text-[5px] text-slate-500">표로 보기</p>

        <ThumbCursor motion="thumb-gantt-cursor" />
      </div>
    </ThumbStage>
  );
}
