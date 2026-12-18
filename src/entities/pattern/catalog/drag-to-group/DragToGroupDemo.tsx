import { useState } from "react";

import { DragToGroup, type GroupBoardEntry } from "@/shared/ui/patterns/drag-to-group/DragToGroup";

// White line glyphs on a 24px grid, one per app.
const APPS = [
  {
    id: "subway",
    name: "지하철",
    tone: "bg-emerald-500",
    glyph:
      "M7 3h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM5 10h14M8 21l2-4M16 21l-2-4",
  },
  {
    id: "calendar",
    name: "캘린더",
    tone: "bg-rose-500",
    glyph:
      "M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 10h16M9 3v4M15 3v4",
  },
  {
    id: "memo",
    name: "메모",
    tone: "bg-amber-400",
    glyph: "M6 4h9l3 3v13H6ZM9 11h6M9 15h6",
  },
  {
    id: "music",
    name: "음악",
    tone: "bg-fuchsia-500",
    glyph: "M9 18V6l10-2v12M9 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM19 16a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  },
  {
    id: "photos",
    name: "사진",
    tone: "bg-orange-400",
    glyph:
      "M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 16l5-5 4 4 2-2 5 5",
  },
  {
    id: "bank",
    name: "은행",
    tone: "bg-indigo-500",
    glyph: "M4 9l8-5 8 5M4 20h16M7 11v6M12 11v6M17 11v6",
  },
  {
    id: "bike",
    name: "따릉이",
    tone: "bg-lime-500",
    glyph:
      "M9 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM21 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM6 16l4-7h5l3 7M12 16l3-7M9 6h3",
  },
  {
    id: "bus",
    name: "버스",
    tone: "bg-sky-500",
    glyph: "M7 3h10a2 2 0 0 1 2 2v12H5V5a2 2 0 0 1 2-2ZM5 10h14M8 17v3M16 17v3",
  },
];

const INITIAL: readonly GroupBoardEntry[] = APPS.map(({ id, name, tone, glyph }) => ({
  kind: "item",
  item: {
    id,
    name,
    icon: (
      <span className={`grid size-full place-items-center ${tone}`}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-3/5"
        >
          <path d={glyph} />
        </svg>
      </span>
    ),
  },
}));

export function DragToGroupDemo() {
  const [entries, setEntries] = useState(INITIAL);

  return (
    <section className="w-full max-w-xs">
      <h3 className="mb-2 text-sm font-semibold text-slate-900">앱 정리</h3>
      <DragToGroup
        entries={entries}
        onChange={setEntries}
        labels={{
          board: "앱",
          instructions: "Enter로 집고 방향키로 묶을 앱을 고른 뒤 Enter. Esc는 취소",
          newGroup: "새 그룹",
          groupButton: (name, count) => `${name}, 앱 ${count}개`,
          nameField: "그룹 이름",
          close: "닫기",
          picked: (name) => `${name} 집음`,
          over: (name) => `${name} 위`,
          created: (group, names) => `${group} 만듦 · ${names.join(", ")}`,
          added: (name, group) => `${name} → ${group}`,
          cancelled: (name) => `${name} 제자리`,
        }}
      />
    </section>
  );
}
