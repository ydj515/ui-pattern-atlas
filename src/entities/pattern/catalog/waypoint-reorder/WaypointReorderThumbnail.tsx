import type { ReactNode } from "react";

import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// The demo's 130×150 map at 60px wide (× 0.4615), placed at (8, 14).
const K = 60 / 130;
const PIN = {
  stay: { x: 8 + 20 * K, y: 14 + 125 * K },
  cafe: { x: 8 + 40 * K, y: 14 + 40 * K },
  museum: { x: 8 + 110 * K, y: 14 + 60 * K },
  dinner: { x: 8 + 100 * K, y: 14 + 130 * K },
};
type Stop = keyof typeof PIN;
const BEFORE: Stop[] = ["stay", "cafe", "museum", "dinner"];
const AFTER: Stop[] = ["stay", "museum", "cafe", "dinner"];
// List items are 13px tall, 20px apart from y 14.
const itemY = (index: number) => 14 + index * 20;

function Route({ order, motion }: { order: Stop[]; motion: string }) {
  return (
    <svg
      className={`thumb-anim ${motion} absolute inset-0 overflow-visible`}
      width={176}
      height={112}
    >
      <polyline
        points={order.map((stop) => `${PIN[stop].x},${PIN[stop].y}`).join(" ")}
        fill="none"
        strokeWidth={1.2}
        strokeDasharray="2.5 1.8"
        className="stroke-blue-500"
      />
    </svg>
  );
}

function Badge({ number, dark = false }: { number: number; dark?: boolean }) {
  return (
    <span
      className={`grid size-[8px] place-items-center rounded-full text-[5px] leading-none font-semibold text-white ${dark ? "bg-slate-700" : "bg-blue-600"}`}
    >
      {number}
    </span>
  );
}

function Item({
  name,
  index,
  selected = false,
  motion = "",
  children,
}: {
  name: string;
  index: number;
  selected?: boolean;
  motion?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`thumb-anim ${motion} absolute left-[74px] flex h-[13px] w-[94px] items-center gap-[3px] rounded-[3px] border px-[3px] text-[6px] ${selected ? "border-blue-500 bg-blue-50" : "border-slate-200 bg-white"}`}
      style={{ top: itemY(index) }}
    >
      <span className="relative size-[8px]">{children}</span>
      <span className="flex-1">{name}</span>
      {index > 0 && <span className="text-[6px] text-slate-400">⠿</span>}
    </div>
  );
}

/**
 * Same flow as WaypointReorderDemo: drag 카페 below 미술관. Pin numbers, the route and each
 * leg time change together, the total goes from 39 to 49 minutes, and 카페 stays selected.
 * Base frame (motion off): the starting order.
 */
export function WaypointReorderThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-way absolute inset-0">
        <p className="absolute top-[3px] left-[8px] text-[6.5px] font-semibold">성수동 하루 일정</p>
        <span className="absolute top-[14px] left-[8px] h-[69px] w-[60px] rounded-[3px] bg-emerald-50" />
        <Route order={BEFORE} motion="thumb-way-before" />
        <Route order={AFTER} motion="thumb-way-after opacity-0" />
        <span
          className="absolute size-[14px] -translate-1/2 rounded-full bg-blue-500/25"
          style={{ left: PIN.cafe.x, top: PIN.cafe.y }}
        />
        {(Object.keys(PIN) as Stop[]).map((stop) => (
          <span
            key={stop}
            className="absolute -translate-1/2"
            style={{ left: PIN[stop].x, top: PIN[stop].y }}
          >
            <span className="relative block size-[8px]">
              <span className="thumb-anim thumb-way-before absolute inset-0">
                <Badge number={BEFORE.indexOf(stop) + 1} dark={stop === "stay"} />
              </span>
              <span className="thumb-anim thumb-way-after absolute inset-0 opacity-0">
                <Badge number={AFTER.indexOf(stop) + 1} dark={stop === "stay"} />
              </span>
            </span>
          </span>
        ))}

        {[
          ["도보 15분", "도보 19분"],
          ["도보 12분", "도보 12분"],
          ["도보 12분", "도보 18분"],
        ].map(([before, after], index) => (
          <p
            key={index}
            className="absolute left-[80px] text-[5px] leading-[7px] text-slate-500"
            style={{ top: itemY(index) + 13 }}
          >
            <span className="thumb-anim thumb-way-before absolute whitespace-nowrap">
              ↓ {before}
            </span>
            <span className="thumb-anim thumb-way-after absolute whitespace-nowrap opacity-0">
              ↓ {after}
            </span>
          </p>
        ))}

        <Item name="숙소" index={0}>
          <Badge number={1} dark />
        </Item>
        <Item name="식당" index={3}>
          <Badge number={4} />
        </Item>
        <Item name="미술관" index={2} motion="thumb-way-up">
          <span className="thumb-anim thumb-way-before absolute inset-0">
            <Badge number={3} />
          </span>
          <span className="thumb-anim thumb-way-after absolute inset-0 opacity-0">
            <Badge number={2} />
          </span>
        </Item>
        <Item name="카페" index={1} selected motion="thumb-way-down">
          <span className="thumb-anim thumb-way-before absolute inset-0">
            <Badge number={2} />
          </span>
          <span className="thumb-anim thumb-way-after absolute inset-0 opacity-0">
            <Badge number={3} />
          </span>
        </Item>

        <p className="absolute top-[96px] left-[74px] text-[6px] font-medium text-slate-700">
          <span className="thumb-anim thumb-way-before absolute whitespace-nowrap">
            총 도보 39분
          </span>
          <span className="thumb-anim thumb-way-after absolute whitespace-nowrap opacity-0">
            총 도보 49분
          </span>
        </p>

        <ThumbCursor motion="thumb-way-cursor" />
      </div>
    </ThumbStage>
  );
}
