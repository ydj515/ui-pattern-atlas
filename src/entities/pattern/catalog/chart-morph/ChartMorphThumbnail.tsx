import type { CSSProperties } from "react";

import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// Same week as ChartMorphDemo.
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const VISITORS = [180, 140, 210, 260, 390, 520, 460];
const LEFT = 12;
const BASE = 86;
const HEIGHT = 60;
const SLOT = 152 / VISITORS.length;
const TOP = Math.max(...VISITORS) * 1.15;
const DOT = 4;
const marks = VISITORS.map((value, index) => ({
  x: LEFT + SLOT * (index + 0.5),
  h: (value / TOP) * HEIGHT,
}));

/**
 * Same flow as ChartMorphDemo: 막대 turns each dot of 성수 팝업 방문자 into a bar at the same
 * x position, and 선 turns the bars back into dots joined by the line. Base frame is the bars.
 */
export function ChartMorphThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-chart-morph contents">
        <p className="absolute top-[6px] left-[8px] text-[7px] font-semibold">성수 팝업 방문자</p>
        <span className="absolute top-[5px] left-[124px] h-[12px] w-[44px] rounded-[4px] bg-slate-100" />
        <span className="thumb-anim thumb-cmorph-pick absolute top-[6px] left-[147px] h-[10px] w-[20px] rounded-[3px] bg-white shadow-sm" />
        <span className="absolute top-[5px] left-[124px] flex h-[12px] w-[44px] text-[6px] font-medium">
          <span className="grid flex-1 place-items-center">선</span>
          <span className="grid flex-1 place-items-center">막대</span>
        </span>

        <svg
          viewBox="0 0 176 112"
          className="thumb-anim thumb-cmorph-line absolute inset-0 size-full opacity-0"
        >
          <polyline
            points={marks.map((mark) => `${mark.x},${BASE - mark.h + DOT / 2}`).join(" ")}
            fill="none"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="stroke-blue-600"
          />
        </svg>
        {marks.map((mark, index) => (
          <span
            key={DAYS[index]}
            className="thumb-anim thumb-cmorph-mark absolute w-[10px] origin-top rounded-t-[1.5px] bg-blue-600"
            style={
              {
                left: mark.x - 5,
                top: BASE - mark.h,
                height: mark.h,
                "--cmorph-dot": DOT / mark.h,
              } as CSSProperties
            }
          />
        ))}
        <span className="absolute top-[86px] left-[12px] h-px w-[152px] bg-slate-200" />
        {DAYS.map((day, index) => (
          <span
            key={day}
            className="absolute top-[89px] w-[12px] text-center text-[6px] text-slate-500"
            style={{ left: (marks[index]?.x ?? 0) - 6 }}
          >
            {day}
          </span>
        ))}
        <ThumbCursor motion="thumb-cmorph-cursor" />
      </div>
    </ThumbStage>
  );
}
