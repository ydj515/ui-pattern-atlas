import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { recommend } from "@/entities/flow-guide/model/rules";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  CheckboxCondition,
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

import {
  DURATIONS,
  ORDERS,
  TARGET,
  clock,
  moveItem,
  totalMinutes,
  type Size,
} from "@/pages/playlist-order-guide/model/playlist";

type Method = (typeof GUIDE_RULES.reorderGuide.methods)[number];
const METHODS = GUIDE_RULES.reorderGuide.methods;
const SIZES: readonly Size[] = ["short", "long"];
type MenuItem = "top" | "up" | "down" | "bottom" | "remove";
const MENU_ITEMS: readonly MenuItem[] = ["top", "up", "down", "bottom", "remove"];
/** How long the undo bar stays after a song is taken out. */
const UNDO_MS = 5000;

// Catalog entries for what the demo uses: the list with handles, dragging, the handle itself,
// the row menu and the notice once the song is on top.
const relatedSlugs = GUIDE_RULES.reorderGuide.related;

/** Tints for the song covers, so neighbouring rows look different. */
const COVERS = [
  "bg-canvas-music/25",
  "bg-canvas-warning/25",
  "bg-canvas-office/25",
  "bg-canvas-bank/25",
  "bg-canvas-muted/30",
];

export function PlaylistOrderGuidePage() {
  const t = useMessages().reorderGuide;
  const [size, setSize] = useState<Size>("short");
  const [keyboard, setKeyboard] = useState(false);
  const [method, setMethod] = useState<Method>("drag");
  const [order, setOrder] = useState<readonly number[]>(ORDERS.short);
  const [taps, setTaps] = useState(0);
  // The song being dragged, and the order before it was lifted with the keyboard.
  const [dragged, setDragged] = useState<number | null>(null);
  // Where the dragged copy sits in the list, and where on the row it was grabbed.
  const [dragTop, setDragTop] = useState(0);
  const grab = useRef(0);
  // Where each row was before the last move, so rows slide to their new place.
  const positions = useRef(new Map<number, number>());

  useLayoutEffect(() => {
    const rows = Array.from(listRef.current?.children ?? []) as HTMLElement[];
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? true;
    for (const row of rows) {
      const song = Number(row.dataset.song);
      const before = positions.current.get(song);
      positions.current.set(song, row.offsetTop);
      if (still || before === undefined || before === row.offsetTop || !row.animate) continue;
      row.animate(
        [{ transform: `translateY(${before - row.offsetTop}px)` }, { transform: "none" }],
        { duration: 150, easing: "ease-out" },
      );
    }
  }, [order]);
  const [lifted, setLifted] = useState<readonly number[] | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  // Moving a row can take focus off its control, so it is put back after each move.
  const [focus, setFocus] = useState<{ readonly id: string; readonly count: number } | null>(null);
  const [menu, setMenu] = useState<number | null>(null);
  // Rows in the lower half open their menu upwards so it stays inside the list.
  const [menuUp, setMenuUp] = useState(false);
  const [message, setMessage] = useState("");
  const [playing, setPlaying] = useState(false);
  // The song started and how far into it, in seconds; it plays on to the next in the list.
  const [play, setPlay] = useState<{ readonly song: number; readonly at: number } | null>(null);
  const [adding, setAdding] = useState(false);
  const latestOrder = useRef(order);
  useEffect(() => {
    latestOrder.current = order;
  }, [order]);
  // The end of the list stops the player.
  const playingNow = playing && play !== null;
  useEffect(() => {
    if (!playingNow) return;
    const timer = setInterval(() => {
      setPlay((current) => {
        if (!current) return current;
        if (current.at + 1 < DURATIONS[current.song]!) return { ...current, at: current.at + 1 };
        const list = latestOrder.current;
        const next = list[list.indexOf(current.song) + 1];
        return next === undefined ? null : { song: next, at: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [playingNow]);
  // The song last taken out and where it was, so it can be put back.
  const [removed, setRemoved] = useState<{ readonly song: number; readonly index: number } | null>(
    null,
  );
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (focus) document.getElementById(focus.id)?.focus();
  }, [focus]);

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => {
      // Undo is about to go; if it has the focus, the focus moves on to adding songs.
      if (document.activeElement?.id === "playlist-undo") {
        setFocus((current) => ({ id: "playlist-add", count: (current?.count ?? 0) + 1 }));
      }
      setRemoved(null);
    }, UNDO_MS);
    return () => clearTimeout(timer);
  }, [removed]);

  // A drag ends wherever the pointer is let go, even when the handle lost hold of it.
  const dragging = dragged !== null;
  useEffect(() => {
    if (!dragging) return;
    const end = () => setDragged(null);
    document.addEventListener("pointerup", end);
    document.addEventListener("pointercancel", end);
    return () => {
      document.removeEventListener("pointerup", end);
      document.removeEventListener("pointercancel", end);
    };
  }, [dragging]);

  function refocus(id: string) {
    setFocus((current) => ({ id, count: (current?.count ?? 0) + 1 }));
  }

  const onTop = order[0] === TARGET;
  const wasOnTop = useRef(false);
  useEffect(() => {
    if (onTop && !wasOnTop.current && dragged === null && lifted === null) {
      setToast((current) => ({ id: (current?.id ?? 0) + 1, text: t.done }));
    }
    wasOnTop.current = onTop && dragged === null && lifted === null;
  }, [onTop, dragged, lifted, t.done]);

  const title = (song: number) => t.songs[song]!.title;

  function move(song: number, to: number) {
    const from = order.indexOf(song);
    const next = moveItem(order, from, to);
    setOrder(next);
    return next;
  }

  function pointerDown(event: PointerEvent<HTMLButtonElement>, song: number) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const row = event.currentTarget.closest("li")!.getBoundingClientRect();
    const view = scrollRef.current!;
    // A drag ends a keyboard lift, so Escape cannot undo the drag afterwards.
    settleLift();
    grab.current = event.clientY - row.top;
    setDragTop(row.top - view.getBoundingClientRect().top + view.scrollTop);
    setDragged(song);
  }

  function pointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (dragged === null || !listRef.current || !scrollRef.current) return;
    const from = order.indexOf(dragged);
    const rows = Array.from(listRef.current.children);
    const to = rows.filter((row, index) => {
      if (index === from) return false;
      const box = row.getBoundingClientRect();
      return box.top + box.height / 2 < event.clientY;
    }).length;
    if (to !== from) move(dragged, to);
    const scroll = scrollRef.current;
    setDragTop(
      event.clientY - grab.current - scroll.getBoundingClientRect().top + scroll.scrollTop,
    );
    // Near the edges the list scrolls, so a song can be dragged past what is on screen.
    const view = scrollRef.current.getBoundingClientRect();
    if (event.clientY < view.top + 32) scrollRef.current.scrollBy(0, -12);
    if (event.clientY > view.bottom - 32) scrollRef.current.scrollBy(0, 12);
  }

  function pointerUp() {
    if (dragged === null) return;
    setTaps((current) => current + 1);
    setDragged(null);
  }

  /**
   * Pressing a handle without a pointer (Enter, Space or an assistive technology) lifts its song,
   * or drops the one lifted. A mouse or touch press drags instead.
   */
  function liftOrDrop(pressed: number) {
    const song = lifted && held !== null ? held : pressed;
    setTaps((current) => current + 1);
    if (lifted) {
      setLifted(null);
      setHeld(null);
      setMessage(t.dropped(title(song), order.indexOf(song) + 1));
    } else {
      setLifted(order);
      setHeld(song);
      setMessage(t.lifted(title(song)));
    }
  }

  function handleKey(event: KeyboardEvent<HTMLButtonElement>, pressed: number) {
    // While a song is lifted, the keys move and drop that song, whichever handle has the focus.
    const song = lifted && held !== null ? held : pressed;
    const index = order.indexOf(song);
    if (lifted && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      setTaps((current) => current + 1);
      const next = move(song, index + (event.key === "ArrowUp" ? -1 : 1));
      setMessage(t.position(title(song), next.indexOf(song) + 1, next.length));
      refocus(`handle-${song}`);
    } else if (lifted && event.key === "Escape") {
      setOrder(lifted);
      setLifted(null);
      setHeld(null);
      refocus(`handle-${song}`);
      setMessage(t.cancelled);
    }
  }

  function step(song: number, by: number) {
    settleLift();
    setTaps((current) => current + 1);
    const next = move(song, order.indexOf(song) + by);
    const index = next.indexOf(song);
    // At either end the pressed button is disabled, so focus goes to the other one.
    refocus(
      `${index === 0 ? "down" : index === next.length - 1 ? "up" : by < 0 ? "up" : "down"}-${song}`,
    );
    setMessage(t.position(title(song), next.indexOf(song) + 1, next.length));
  }

  /** The control that stands for a song in this method, for focus after a removal or undo. */
  const controlOf = (song: number) => `${method === "menu" ? "more" : "remove"}-${song}`;

  /** Ends a keyboard lift where the song is, before another change to the list. */
  function settleLift() {
    setLifted(null);
    setHeld(null);
  }

  function remove(song: number) {
    const index = order.indexOf(song);
    const next = order.filter((other) => other !== song);
    settleLift();
    setOrder(next);
    // The song playing goes on to the one after it, or the player stops at the end.
    if (play?.song === song) {
      const after = order[index + 1];
      setPlay(after === undefined ? null : { song: after, at: 0 });
    }
    setRemoved({ song, index });
    setMessage(t.removed(title(song)));
    const neighbour = next[Math.min(index, next.length - 1)];
    refocus(neighbour === undefined ? "playlist-undo" : controlOf(neighbour));
  }

  function add(song: number) {
    settleLift();
    setOrder([...order, song]);
    // Adding the removed song back leaves nothing to undo.
    if (removed?.song === song) setRemoved(null);
    setMessage(t.added(title(song)));
  }

  function togglePlay() {
    if (playingNow) {
      setPlaying(false);
      return;
    }
    if (play === null || !order.includes(play.song)) {
      setPlay(order[0] === undefined ? null : { song: order[0], at: 0 });
    }
    setPlaying(true);
  }

  function choose(song: number, item: MenuItem) {
    settleLift();
    setTaps((current) => current + 1);
    setMenu(null);
    const index = order.indexOf(song);
    if (item === "remove") {
      remove(song);
      return;
    }
    const to = { top: 0, up: index - 1, down: index + 1, bottom: order.length - 1 }[item];
    const next = move(song, to);
    setMessage(t.position(title(song), next.indexOf(song) + 1, next.length));
    refocus(`more-${song}`);
  }

  function undo() {
    if (!removed || order.includes(removed.song)) return;
    const next = [...order];
    next.splice(removed.index, 0, removed.song);
    // Any other change to the order ends a keyboard lift; Escape must not take the song back out.
    settleLift();
    setOrder(next);
    setRemoved(null);
    setMessage(t.restored(title(removed.song)));
    refocus(controlOf(removed.song));
  }

  function restart(nextSize = size) {
    setOrder(ORDERS[nextSize]);
    setRemoved(null);
    setPlaying(false);
    setPlay(null);
    setAdding(false);
    setTaps(0);
    setDragged(null);
    setLifted(null);
    setHeld(null);
    setMenu(null);
    setMessage("");
    setToast(null);
    wasOnTop.current = false;
    positions.current.clear();
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }

  function reset() {
    setSize("short");
    setKeyboard(false);
    setMethod("drag");
    setToast(null);
    restart("short");
  }
  const icon =
    "grid size-9 shrink-0 place-items-center rounded-full text-canvas-muted hover:bg-canvas hover:text-canvas-ink disabled:text-canvas-muted/30 disabled:hover:bg-transparent";

  const facts = { size, keyboard };
  const recommendation = recommend(GUIDE_RULES.reorderGuide, facts);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[t.summary[size], keyboard ? t.summary.keyboard : t.summary.pointer]}
        >
          <SegmentedCondition
            label={t.size}
            options={SIZES.map((value) => ({ value, label: t.sizes[value] }))}
            value={size}
            onChange={(value) => {
              setSize(value);
              restart(value);
            }}
          />
          <CheckboxCondition
            label={t.keyboard}
            checked={keyboard}
            onChange={(checked) => {
              setKeyboard(checked);
              restart();
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="reorder-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative flex w-full justify-center">
            <section
              aria-labelledby="playlist-name"
              className="relative flex h-[46rem] w-full flex-col overflow-hidden rounded-surface contain-inline-size bg-canvas-raised text-canvas-ink scheme-light md:h-[36rem] md:w-80"
            >
              <header inert={adding} className="flex min-h-12 items-center gap-2 px-4">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="-ml-1 size-6">
                  <path
                    d="m14.5 6-6 6 6 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div>
                  <h2 id="playlist-name" className="text-body font-semibold">
                    {t.playlist}
                  </h2>
                  <p className="text-caption text-canvas-muted">
                    {t.app} · {t.songCount(order.length)} · {t.minutes(totalMinutes(order))}
                  </p>
                </div>
              </header>
              <div
                ref={scrollRef}
                inert={adding}
                className="relative min-h-0 flex-1 overflow-y-auto border-y border-canvas-muted/15"
              >
                <ol ref={listRef} aria-label={t.playlist} className="py-1">
                  {order.map((song, index) => {
                    const name = title(song);
                    // A dragged song leaves a dashed slot where it will land; a song lifted with
                    // the keyboard rises out of the list where it is.
                    const state =
                      dragged === song
                        ? "rounded-control bg-canvas-music/5 outline-2 -outline-offset-4 outline-canvas-music/50 outline-dashed [&>*]:opacity-30"
                        : held === song
                          ? "z-10 rounded-control bg-canvas-raised shadow-overlay ring-2 ring-canvas-music"
                          : "";
                    return (
                      <li
                        key={song}
                        data-song={song}
                        className={`relative flex items-center gap-3 px-4 py-2 ${state}`}
                      >
                        {method !== "menu" && (
                          <button
                            id={`remove-${song}`}
                            type="button"
                            aria-label={t.removeSong(name)}
                            onClick={() => {
                              setTaps((current) => current + 1);
                              remove(song);
                            }}
                            className="-mr-1 grid size-8 shrink-0 place-items-center rounded-full text-canvas-danger hover:bg-canvas-danger/10"
                          >
                            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                              <circle cx="10" cy="10" r="8" fill="currentColor" />
                              <path
                                d="M6 10h8"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                className="stroke-canvas-raised"
                              />
                            </svg>
                          </button>
                        )}
                        <SongInfo song={song} playing={playingNow && play.song === song} />
                        {method === "drag" && (
                          <button
                            id={`handle-${song}`}
                            type="button"
                            aria-label={t.handle(name)}
                            aria-describedby="reorder-help"
                            onPointerDown={(event) => pointerDown(event, song)}
                            onPointerMove={pointerMove}
                            onPointerUp={pointerUp}
                            onPointerCancel={pointerUp}
                            onKeyDown={(event) => handleKey(event, song)}
                            onClick={(event) => {
                              if (event.detail === 0) liftOrDrop(song);
                            }}
                            className={`${icon} cursor-grab touch-none active:cursor-grabbing`}
                          >
                            <HandleIcon />
                          </button>
                        )}
                        {method === "buttons" && (
                          <span className="flex">
                            <button
                              type="button"
                              id={`up-${song}`}
                              aria-label={t.up(name)}
                              disabled={index === 0}
                              onClick={() => step(song, -1)}
                              className={icon}
                            >
                              <Chevron up />
                            </button>
                            <button
                              type="button"
                              id={`down-${song}`}
                              aria-label={t.down(name)}
                              disabled={index === order.length - 1}
                              onClick={() => step(song, 1)}
                              className={icon}
                            >
                              <Chevron />
                            </button>
                          </span>
                        )}
                        {method === "menu" && (
                          <span className="relative">
                            <button
                              type="button"
                              id={`more-${song}`}
                              aria-label={t.more(name)}
                              aria-haspopup="menu"
                              aria-expanded={menu === song}
                              onClick={(event) => {
                                setTaps((current) => current + 1);
                                const view = scrollRef.current!.getBoundingClientRect();
                                const box = event.currentTarget.getBoundingClientRect();
                                setMenuUp(box.top > view.top + view.height / 2);
                                setMenu(menu === song ? null : song);
                              }}
                              className={icon}
                            >
                              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                                <path
                                  d="M12 6h.01M12 12h.01M12 18h.01"
                                  stroke="currentColor"
                                  strokeWidth="2.6"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </button>
                            {menu === song && (
                              <RowMenu
                                label={t.more(name)}
                                up={menuUp}
                                first={index === 0}
                                last={index === order.length - 1}
                                onChoose={(item) => choose(song, item)}
                                onClose={() => {
                                  setMenu(null);
                                  refocus(`more-${song}`);
                                }}
                                onLeave={() => setMenu(null)}
                              />
                            )}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
                <button
                  id="playlist-add"
                  type="button"
                  onClick={() => setAdding(true)}
                  className="mx-4 mb-3 flex min-h-11 w-[calc(100%-2rem)] items-center justify-center gap-2 rounded-control border border-dashed border-canvas-muted/40 text-body-sm font-medium text-canvas-muted hover:bg-canvas hover:text-canvas-ink"
                >
                  <span aria-hidden="true">+</span>
                  {t.addSongs}
                </button>
                {dragged !== null && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-2 z-20 flex rotate-1 items-center gap-3 rounded-control bg-canvas-raised px-2 py-2 shadow-overlay ring-1 ring-canvas-music/30"
                    style={{ top: dragTop }}
                  >
                    <SongInfo song={dragged} />
                    <span className="grid size-9 shrink-0 place-items-center text-canvas-ink">
                      <HandleIcon />
                    </span>
                  </div>
                )}
              </div>
              <p id="reorder-help" className="sr-only">
                {t.help}
              </p>
              <p role="status" className="sr-only">
                {message}
              </p>
              {removed && (
                <div
                  inert={adding}
                  className="flex items-center gap-2 border-b border-canvas-muted/15 bg-canvas-ink px-4 py-1.5 text-body-sm text-canvas-raised"
                >
                  <span className="min-w-0 flex-1 truncate">{t.removed(title(removed.song))}</span>
                  <button
                    id="playlist-undo"
                    type="button"
                    onClick={undo}
                    className="min-h-9 shrink-0 rounded-control px-2 font-semibold text-canvas-raised underline underline-offset-2 hover:bg-canvas-raised/10"
                  >
                    {t.undo}
                  </button>
                </div>
              )}
              <footer inert={adding} className="flex items-center gap-3 px-4 py-3">
                <span
                  aria-hidden="true"
                  className={`grid size-10 shrink-0 place-items-center rounded-control text-caption font-semibold ${COVERS[order[0]! % COVERS.length]}`}
                >
                  {title(play?.song ?? order[0] ?? 0).slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-caption text-canvas-muted">
                    {play ? (playingNow ? t.nowPlaying : t.paused) : t.next}
                  </p>
                  <p className="truncate text-body-sm font-medium">
                    {order.length === 0 && !play ? t.empty : title(play?.song ?? order[0]!)}
                  </p>
                  {play && (
                    <div className="mt-1 flex items-center gap-2 text-micro text-canvas-muted tabular-nums">
                      <span
                        role="progressbar"
                        aria-label={t.progress}
                        aria-valuemin={0}
                        aria-valuemax={DURATIONS[play.song]}
                        aria-valuenow={play.at}
                        aria-valuetext={`${clock(play.at)} / ${clock(DURATIONS[play.song]!)}`}
                        className="block h-1 flex-1 overflow-hidden rounded-full bg-canvas-muted/20"
                      >
                        <span
                          className="block h-full bg-canvas-music"
                          style={{ width: `${(play.at / DURATIONS[play.song]!) * 100}%` }}
                        />
                      </span>
                      {clock(play.at)}
                    </div>
                  )}
                </div>
                <span className="text-caption text-canvas-muted tabular-nums">{t.taps(taps)}</span>
                <button
                  type="button"
                  aria-label={playingNow ? t.pause : t.play}
                  disabled={order.length === 0 && !play}
                  onClick={togglePlay}
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-canvas-music text-canvas-raised hover:bg-canvas-music/90"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
                    {playingNow ? (
                      <path d="M7 5.5h3.5v13H7ZM13.5 5.5H17v13h-3.5Z" fill="currentColor" />
                    ) : (
                      <path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" />
                    )}
                  </svg>
                </button>
              </footer>
              {adding && (
                <AddSongs
                  missing={t.songs.map((_, song) => song).filter((song) => !order.includes(song))}
                  onAdd={add}
                  onClose={() => {
                    setAdding(false);
                    refocus("playlist-add");
                  }}
                />
              )}
            </section>
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** Songs not in the playlist yet, each with an add button; the sheet stays open for more. */
function AddSongs({
  missing,
  onAdd,
  onClose,
}: {
  readonly missing: readonly number[];
  readonly onAdd: (song: number) => void;
  readonly onClose: () => void;
}) {
  const t = useMessages().reorderGuide;
  const id = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => heading.current?.focus(), []);

  /** Adds the song and keeps the focus in the sheet, on the next song or the heading. */
  function addAt(song: number, index: number) {
    onAdd(song);
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll("button");
      (buttons?.[Math.min(index, buttons.length - 1)] ?? heading.current)?.focus();
    });
  }

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end bg-canvas-ink/30">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
          keepTabInside(event);
        }}
        className="flex max-h-[75%] flex-col rounded-t-surface bg-canvas-raised shadow-overlay"
      >
        <div className="flex min-h-12 items-center justify-between px-4 pt-2">
          <h3 id={id} ref={heading} tabIndex={-1} className="text-body font-semibold outline-none">
            {t.addSongs}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 rounded-control px-2 text-body-sm font-medium hover:bg-canvas"
          >
            {t.close}
          </button>
        </div>
        {missing.length === 0 ? (
          <p className="px-4 pt-2 pb-6 text-body-sm text-canvas-muted">{t.allIn}</p>
        ) : (
          <ul ref={list} className="min-h-0 overflow-y-auto pb-2">
            {missing.map((song, index) => (
              <li key={song} className="flex items-center gap-3 px-4 py-2">
                <SongInfo song={song} />
                <button
                  type="button"
                  aria-label={t.addSong(t.songs[song]!.title)}
                  onClick={() => addAt(song, index)}
                  className="grid size-9 shrink-0 place-items-center rounded-full text-canvas-music hover:bg-canvas"
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                    <path
                      d="M10 4v12M4 10h12"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Chevron({ up = false }: { readonly up?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path
        d={up ? "m6 15 6-6 6 6" : "m6 9 6 6 6-6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The row's menu: focus starts on the first item, arrows move, Escape closes. */
function RowMenu({
  label,
  up,
  first,
  last,
  onChoose,
  onClose,
  onLeave,
}: {
  readonly label: string;
  readonly up: boolean;
  readonly first: boolean;
  readonly last: boolean;
  readonly onChoose: (item: MenuItem) => void;
  readonly onClose: () => void;
  /** The focus went on to something outside the menu, as Tab does; the focus stays there. */
  readonly onLeave: () => void;
}) {
  const t = useMessages().reorderGuide;
  const ref = useRef<HTMLDivElement>(null);
  // With one song both ends apply, and only Remove is left.
  const items = MENU_ITEMS.filter(
    (item) =>
      !(first && (item === "top" || item === "up")) &&
      !(last && (item === "down" || item === "bottom")),
  );
  const danger = "text-canvas-danger border-t border-canvas-muted/15";

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
  }, []);

  function key(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(ref.current?.querySelectorAll("button") ?? []);
    const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "Escape") onClose();
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const by = event.key === "ArrowDown" ? 1 : -1;
      buttons[(index + by + buttons.length) % buttons.length]?.focus();
    }
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label={label}
      onKeyDown={key}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next instanceof Node && !event.currentTarget.contains(next)) onLeave();
      }}
      className={`absolute right-0 z-20 grid ${up ? "bottom-full mb-1" : "top-full mt-1"} w-36 rounded-control bg-canvas-raised py-1 shadow-overlay`}
    >
      {items.map((item) => (
        <button
          key={item}
          type="button"
          role="menuitem"
          onClick={() => onChoose(item)}
          className={`min-h-10 px-3 text-left text-body-sm hover:bg-canvas focus:bg-canvas focus-visible:-outline-offset-2 ${item === "remove" ? danger : ""}`}
        >
          {t.menuItems[item]}
        </button>
      ))}
    </div>
  );
}

function SongInfo({
  song,
  playing = false,
}: {
  readonly song: number;
  readonly playing?: boolean;
}) {
  const t = useMessages().reorderGuide;
  const { title, artist } = t.songs[song]!;
  return (
    <>
      <span
        aria-hidden="true"
        className={`grid size-10 shrink-0 place-items-center rounded-control text-caption font-semibold ${COVERS[song % COVERS.length]}`}
      >
        {title.slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <p className={`truncate text-body-sm ${song === TARGET ? "font-semibold" : ""}`}>{title}</p>
        <p className="truncate text-caption text-canvas-muted">
          {playing && <span className="font-medium text-canvas-music">{t.nowPlaying} · </span>}
          {artist} · <span className="tabular-nums">{clock(DURATIONS[song]!)}</span>
        </p>
      </div>
    </>
  );
}

function HandleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
      <path
        d="M5 8h14M5 12h14M5 16h14"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
