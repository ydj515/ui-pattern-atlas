import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

export interface GroupableItem {
  readonly id: string;
  readonly name: string;
  /** Small square picture, e.g. an app icon. */
  readonly icon: ReactNode;
}

export interface ItemGroup {
  readonly id: string;
  readonly name: string;
  readonly items: readonly GroupableItem[];
}

export type GroupBoardEntry =
  | { readonly kind: "item"; readonly item: GroupableItem }
  | { readonly kind: "group"; readonly group: ItemGroup };

export interface DragToGroupLabels {
  readonly board: string;
  /** How to group without a pointer; read as each item's description. */
  readonly instructions: string;
  /** Shown when a new group has no name yet. */
  readonly newGroup: string;
  readonly groupButton: (name: string, count: number) => string;
  readonly nameField: string;
  readonly close: string;
  readonly picked: (name: string) => string;
  readonly over: (name: string) => string;
  readonly created: (group: string, names: readonly string[]) => string;
  readonly added: (name: string, group: string) => string;
  readonly cancelled: (name: string) => string;
}

export interface DragToGroupProps {
  readonly entries: readonly GroupBoardEntry[];
  readonly onChange: (entries: readonly GroupBoardEntry[]) => void;
  readonly labels: DragToGroupLabels;
  /** Tiles per row; ↑/↓ move the keyboard target by this many. */
  readonly columns?: number;
}

const entryId = (entry: GroupBoardEntry) =>
  entry.kind === "item" ? entry.item.id : entry.group.id;

/**
 * Drops `draggedId` onto `targetId`. Onto an item, the two become a new group in the target's
 * place; onto a group, the item joins it. Returns the new entries and the resulting group.
 */
export function groupOnto(
  entries: readonly GroupBoardEntry[],
  draggedId: string,
  targetId: string,
  newGroupName: string,
): { entries: readonly GroupBoardEntry[]; group: ItemGroup } | null {
  const dragged = entries.find((entry) => entryId(entry) === draggedId);
  const target = entries.find((entry) => entryId(entry) === targetId);
  if (!dragged || dragged.kind !== "item" || !target || draggedId === targetId) return null;
  const group: ItemGroup =
    target.kind === "group"
      ? { ...target.group, items: [...target.group.items, dragged.item] }
      : { id: `group-${targetId}`, name: newGroupName, items: [target.item, dragged.item] };
  return {
    group,
    entries: entries
      .filter((entry) => entryId(entry) !== draggedId)
      .map((entry) => (entryId(entry) === targetId ? { kind: "group", group } : entry)),
  };
}

interface Drag {
  readonly id: string;
  readonly target: string | null;
  readonly dx: number;
  readonly dy: number;
  readonly byPointer: boolean;
}

/**
 * Board of items where dropping one item onto another makes a group holding both, like a
 * folder; more items can be dropped onto the group. A group opens over the board to show
 * its items and take a name; Escape or the close button closes it and returns focus to the group. From the keyboard: Enter or Space picks an item up, the arrow keys choose what to
 * drop it on, Enter or Space drops and Escape cancels.
 */
export function DragToGroup({ entries, onChange, labels, columns = 4 }: DragToGroupProps) {
  const hintId = useId();
  const panelId = useId();
  const tiles = useRef(new Map<string, HTMLElement>());
  const rects = useRef(new Map<string, DOMRect>());
  const start = useRef({ x: 0, y: 0 });
  const [drag, setDragState] = useState<Drag | null>(null);
  // Read by onBlur, which can fire from a render that has not seen the drop yet.
  const dragRef = useRef<Drag | null>(null);
  const setDrag = (next: Drag | null) => {
    dragRef.current = next;
    setDragState(next);
  };
  const [openId, setOpenId] = useState<string | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");

  const nameOf = (id: string | null) => {
    const entry = entries.find((candidate) => entryId(candidate) === id);
    if (!entry) return "";
    return entry.kind === "item" ? entry.item.name : entry.group.name || labels.newGroup;
  };

  function drop(current: Drag) {
    setDrag(null);
    if (!current.target) {
      if (!current.byPointer) setMessage(labels.cancelled(nameOf(current.id)));
      return;
    }
    const result = groupOnto(entries, current.id, current.target, "");
    if (!result) return;
    const { group } = result;
    const groupName = group.name || labels.newGroup;
    setMessage(
      group.items.length === 2
        ? labels.created(
            groupName,
            group.items.map((item) => item.name),
          )
        : labels.added(nameOf(current.id), groupName),
    );
    onChange(result.entries);
    // The dragged tile is gone; keep focus on the group it went into.
    requestAnimationFrame(() => tiles.current.get(group.id)?.focus());
  }

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>, id: string) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    start.current = { x: event.clientX, y: event.clientY };
    rects.current = new Map(
      [...tiles.current].map(([key, element]) => [key, element.getBoundingClientRect()]),
    );
    setDrag({ id, target: null, dx: 0, dy: 0, byPointer: true });
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag?.byPointer) return;
    const { clientX: x, clientY: y } = event;
    const target =
      [...rects.current].find(
        ([key, rect]) =>
          key !== drag.id && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom,
      )?.[0] ?? null;
    setDrag({ ...drag, target, dx: x - start.current.x, dy: y - start.current.y });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, id: string, index: number) {
    const holding = drag?.id === id && !drag.byPointer ? drag : null;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (holding) {
        drop(holding);
      } else {
        setDrag({ id, target: null, dx: 0, dy: 0, byPointer: false });
        setMessage(labels.picked(nameOf(id)));
      }
      return;
    }
    if (!holding) return;
    if (event.key === "Escape") {
      event.preventDefault();
      drop({ ...holding, target: null });
      return;
    }
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns,
      ArrowDown: columns,
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const from = entries.findIndex((entry) => entryId(entry) === holding.target);
    let next = (from === -1 ? index : from) + step;
    if (next === index) next += Math.sign(step);
    const entry = entries[next];
    if (!entry) return;
    setDrag({ ...holding, target: entryId(entry) });
    setMessage(labels.over(nameOf(entryId(entry))));
  }

  const openGroup = entries.find(
    (entry): entry is Extract<GroupBoardEntry, { kind: "group" }> =>
      entry.kind === "group" && entry.group.id === openId,
  )?.group;

  function rename(name: string) {
    onChange(
      entries.map((entry) =>
        entry.kind === "group" && entry.group.id === openId
          ? { kind: "group", group: { ...entry.group, name } }
          : entry,
      ),
    );
  }

  // The board is inert while a group is open, so focus goes back once it is not.
  function close(id: string) {
    setOpenId(null);
    requestAnimationFrame(() => tiles.current.get(id)?.focus());
  }

  const tileRef = (id: string) => (element: HTMLElement | null) => {
    if (element) tiles.current.set(id, element);
    else tiles.current.delete(id);
  };

  return (
    <div className="w-full">
      <p id={hintId} className="sr-only">
        {labels.instructions}
      </p>
      {/* The board and the open group share one grid cell, so the cell grows to whichever is taller. */}
      <div className="grid">
        <ul
          aria-label={labels.board}
          inert={openGroup !== undefined}
          style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          className="col-start-1 row-start-1 grid touch-none gap-x-2 gap-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3 select-none"
        >
          {entries.map((entry, index) => {
            const id = entryId(entry);
            const isTarget = drag?.target === id;
            const iconRing = isTarget
              ? "ring-2 ring-blue-500 ring-offset-2 ring-offset-slate-50"
              : "";
            if (entry.kind === "group") {
              const { group } = entry;
              const name = group.name || labels.newGroup;
              return (
                <li key={id}>
                  <button
                    ref={tileRef(id)}
                    type="button"
                    aria-label={labels.groupButton(name, group.items.length)}
                    aria-expanded={openId === id}
                    aria-controls={panelId}
                    onClick={() => {
                      setOpenId(id);
                      requestAnimationFrame(() => nameRef.current?.focus());
                    }}
                    className="group flex w-full flex-col items-center gap-1 outline-none"
                  >
                    <span
                      className={`grid size-11 grid-cols-2 place-items-center gap-0.5 rounded-xl bg-slate-200 p-1 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-blue-600 ${iconRing}`}
                    >
                      {group.items.slice(0, 4).map((item) => (
                        <span key={item.id} aria-hidden="true" className="size-4 overflow-hidden">
                          {item.icon}
                        </span>
                      ))}
                    </span>
                    <span className="w-full truncate text-center text-[11px] text-slate-700">
                      {name}
                    </span>
                  </button>
                </li>
              );
            }
            const { item } = entry;
            const dragging = drag?.id === id;
            return (
              <li key={id}>
                <button
                  ref={tileRef(id)}
                  type="button"
                  aria-describedby={hintId}
                  onPointerDown={(event) => handlePointerDown(event, id)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={() => {
                    if (drag?.byPointer) drop(drag);
                  }}
                  onPointerCancel={() => setDrag(null)}
                  onKeyDown={(event) => handleKeyDown(event, id, index)}
                  onBlur={() => {
                    const current = dragRef.current;
                    if (current?.id === id && !current.byPointer)
                      drop({ ...current, target: null });
                  }}
                  style={dragging ? { transform: `translate(${drag.dx}px, ${drag.dy}px)` } : {}}
                  className={`group flex w-full flex-col items-center gap-1 outline-none ${dragging ? "relative z-10 cursor-grabbing" : "cursor-grab transition-transform duration-200 motion-reduce:transition-none"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-11 overflow-hidden rounded-xl group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-blue-600 ${dragging ? "scale-110 shadow-lg motion-reduce:scale-100" : ""} ${iconRing}`}
                  >
                    {item.icon}
                  </span>
                  <span className="w-full truncate text-center text-[11px] text-slate-700">
                    {item.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <div id={panelId} className={openGroup ? "z-20 col-start-1 row-start-1 p-2" : undefined}>
          {openGroup && (
            <section
              aria-label={openGroup.name || labels.newGroup}
              onKeyDown={(event) => {
                if (event.key === "Escape") close(openGroup.id);
              }}
              className="h-full rounded-xl border border-slate-200 bg-white p-3 shadow-lg"
            >
              <div className="flex items-center gap-2">
                <input
                  ref={nameRef}
                  value={openGroup.name}
                  onChange={(event) => rename(event.target.value)}
                  aria-label={labels.nameField}
                  placeholder={labels.newGroup}
                  className="min-w-0 flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600"
                />
                <button
                  type="button"
                  onClick={() => close(openGroup.id)}
                  className="rounded-md px-2 py-1 text-sm text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  {labels.close}
                </button>
              </div>
              <ul className="mt-3 flex flex-wrap gap-3">
                {openGroup.items.map((item) => (
                  <li key={item.id} className="flex w-11 flex-col items-center gap-1">
                    <span aria-hidden="true" className="size-11 overflow-hidden rounded-xl">
                      {item.icon}
                    </span>
                    <span className="w-full truncate text-center text-[11px] text-slate-700">
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
      <p role="status" className="mt-2 h-4 text-xs text-slate-600">
        {message}
      </p>
    </div>
  );
}
