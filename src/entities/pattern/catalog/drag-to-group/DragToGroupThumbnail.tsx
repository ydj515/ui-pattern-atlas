import { ThumbCursor, ThumbStage } from "@/entities/pattern/ui/ThumbStage";

// 4 columns 36px apart; a 20px icon with its name below in each slot.
const slot = (column: number, row: number) => ({ left: 16 + column * 36, top: 9 + row * 36 });

function Tile({
  name,
  tone,
  column,
  row,
  motion = "",
}: {
  readonly name: string;
  readonly tone: string;
  readonly column: number;
  readonly row: number;
  readonly motion?: string;
}) {
  return (
    <div
      className={`absolute w-[36px] ${motion}`}
      style={{ ...slot(column, row), ...(motion ? { opacity: 0 } : {}) }}
    >
      <span className={`mx-auto block h-[20px] w-[20px] rounded-[5px] ${tone}`} />
      <p className="mt-[2px] text-center text-[5.5px] text-slate-700">{name}</p>
    </div>
  );
}

function Group({ tones, motion }: { readonly tones: readonly string[]; readonly motion: string }) {
  return (
    <div className={`thumb-anim absolute w-[36px] ${motion}`} style={slot(0, 0)}>
      <span className="mx-auto grid h-[20px] w-[20px] grid-cols-2 content-start gap-[2px] rounded-[5px] bg-slate-200 p-[3px]">
        {tones.map((tone) => (
          <span key={tone} className={`h-[6px] w-[6px] rounded-[1.5px] ${tone}`} />
        ))}
      </span>
      <p className="mt-[2px] text-center text-[5.5px] text-slate-700">새 그룹</p>
    </div>
  );
}

/**
 * Same board as DragToGroupDemo: drop 버스 on 지하철 to make 새 그룹, then drop 따릉이 into it.
 * Base frame is the group of three.
 */
export function DragToGroupThumbnail() {
  return (
    <ThumbStage>
      <div className="thumb-t-drag-to-group contents">
        <div className="absolute top-[4px] left-[12px] h-[78px] w-[152px] rounded-md border border-slate-200 bg-slate-50" />
        <Tile
          name="지하철"
          tone="bg-emerald-500"
          column={0}
          row={0}
          motion="thumb-anim thumb-dgrp-first"
        />
        <Tile name="캘린더" tone="bg-rose-500" column={1} row={0} />
        <Tile name="메모" tone="bg-amber-400" column={2} row={0} />
        <Tile name="음악" tone="bg-fuchsia-500" column={3} row={0} />
        <Tile name="사진" tone="bg-orange-400" column={0} row={1} />
        <Tile name="은행" tone="bg-indigo-500" column={1} row={1} />
        <Group tones={["bg-emerald-500", "bg-sky-500"]} motion="thumb-dgrp-two opacity-0" />
        <Group tones={["bg-emerald-500", "bg-sky-500", "bg-lime-500"]} motion="thumb-dgrp-three" />
        <span
          className="thumb-anim thumb-dgrp-ring absolute top-[7px] left-[22px] h-[24px] w-[24px] rounded-[6px] border-[1.5px] border-blue-500"
          style={{ opacity: 0 }}
        />
        <Tile
          name="따릉이"
          tone="bg-lime-500"
          column={2}
          row={1}
          motion="thumb-anim thumb-dgrp-bike z-10"
        />
        <Tile
          name="버스"
          tone="bg-sky-500"
          column={3}
          row={1}
          motion="thumb-anim thumb-dgrp-bus z-10"
        />
        <p className="thumb-anim thumb-dgrp-made absolute top-[88px] left-[12px] text-[6.5px] text-slate-600 opacity-0">
          새 그룹 만듦 · 지하철, 버스
        </p>
        <p className="thumb-anim thumb-dgrp-added absolute top-[88px] left-[12px] text-[6.5px] text-slate-600">
          따릉이 → 새 그룹
        </p>
        <ThumbCursor motion="thumb-dgrp-cursor" />
      </div>
    </ThumbStage>
  );
}
