import { useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";

import { useMessages } from "@/shared/i18n/messages";

const photos = [
  "/guide-images/daily-runner.webp",
  "/guide-images/daily-runner-inside.jpg",
  "/guide-images/daily-runner-toe.jpg",
  "/guide-images/daily-runner-heel.jpg",
];
const ZOOM = 2.5;
const STEP = 5;
/** Sideways travel, in px, that turns the photo instead of counting as a tap. */
const SWIPE = 40;

/** Zoom centre, in percent of the photo. */
interface Point {
  readonly x: number;
  readonly y: number;
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

/**
 * Product photos with thumbnails. Pointing at the large photo enlarges it in place, and a
 * minimap in the corner marks the enlarged area. Keyboard: focus the photo, move with the
 * arrow keys, Escape to leave. Touch: tap to enlarge, drag to move, tap again to leave.
 * Previous and next buttons sit on the photo from small tablets up; on phones a sideways swipe
 * on the photo turns it instead.
 */
export function ProductGallery() {
  const t = useMessages().shoeGuide;
  const [index, setIndex] = useState(0);
  const [point, setPoint] = useState<Point | null>(null);
  const dragged = useRef(false);
  const start = useRef<{ readonly x: number; readonly y: number } | null>(null);
  const alt = t.photoAlts[index]!;
  const src = photos[index]!;

  function pointAt(event: PointerEvent<HTMLButtonElement>): Point | null {
    const box = event.currentTarget.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return null;
    return {
      x: clamp(((event.clientX - box.left) / box.width) * 100),
      y: clamp(((event.clientY - box.top) / box.height) * 100),
    };
  }

  function show(next: number) {
    setPoint(null);
    setIndex((next + photos.length) % photos.length);
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType === "touch") {
      // Unzoomed, a finger on the photo is a tap or a swipe; zoomed, it moves the view.
      if (!point || event.buttons === 0) return;
      dragged.current = true;
    }
    setPoint(pointAt(event));
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "touch") return;
    dragged.current = false;
    start.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "touch" || !start.current) return;
    const dx = event.clientX - start.current.x;
    const dy = event.clientY - start.current.y;
    start.current = null;
    if (point) {
      if (!dragged.current) setPoint(null);
    } else if (Math.abs(dx) >= SWIPE && Math.abs(dx) > Math.abs(dy)) {
      show(index + (dx < 0 ? 1 : -1));
    } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      setPoint(pointAt(event));
    }
  }

  /**
   * Pressing the button without a pointer (Enter, Space or an assistive technology) enlarges the
   * photo or puts it back. Mouse and touch clicks are left alone: hovering and tapping already
   * zoom, and their click comes after.
   */
  function onClick(event: MouseEvent) {
    if (event.detail !== 0) return;
    setPoint(point ? null : { x: 50, y: 50 });
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      setPoint(null);
      return;
    }
    const move = {
      ArrowLeft: [-STEP, 0],
      ArrowRight: [STEP, 0],
      ArrowUp: [0, -STEP],
      ArrowDown: [0, STEP],
    }[event.key];
    if (!move) return;
    event.preventDefault();
    setPoint((current) => {
      const from = current ?? { x: 50, y: 50 };
      return { x: clamp(from.x + move[0]!), y: clamp(from.y + move[1]!) };
    });
  }

  // Share of the photo the enlarged view shows, and where that window starts.
  const view = 100 / ZOOM;
  const left = point ? point.x * (1 - 1 / ZOOM) : 0;
  const top = point ? point.y * (1 - 1 / ZOOM) : 0;

  return (
    <section aria-label={t.photos} className="w-full max-w-56 md:max-w-none">
      <div className="relative">
        <button
          type="button"
          aria-label={t.zoom(alt)}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerLeave={(event) => {
            if (event.pointerType !== "touch") setPoint(null);
          }}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) setPoint({ x: 50, y: 50 });
          }}
          onBlur={() => setPoint(null)}
          onKeyDown={onKeyDown}
          onClick={onClick}
          className={`relative block aspect-3/2 w-full cursor-zoom-in overflow-hidden rounded-control ${point ? "touch-none" : "touch-pan-y"}`}
        >
          <img
            src={src}
            alt=""
            width="480"
            height="320"
            draggable={false}
            style={
              point
                ? { transform: `scale(${ZOOM})`, transformOrigin: `${point.x}% ${point.y}%` }
                : undefined
            }
            className="size-full object-cover select-none"
          />
          {point ? (
            <span
              aria-hidden="true"
              data-testid="zoom-minimap"
              className="pointer-events-none absolute right-2 bottom-2 block aspect-3/2 w-1/4 min-w-16 overflow-hidden rounded-tag border border-canvas-raised shadow-overlay"
            >
              <img src={src} alt="" className="size-full object-cover" />
              <span
                style={{ left: `${left}%`, top: `${top}%`, width: `${view}%`, height: `${view}%` }}
                className="absolute block border-2 border-canvas-ink bg-canvas-raised/30"
              />
            </span>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="absolute right-2 bottom-2 size-7 rounded-full bg-canvas-raised/85 p-1.5 text-canvas-ink"
            >
              <circle cx="8.5" cy="8.5" r="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="m12.5 12.5 4 4M8.5 6.5v4m-2-2h4" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          )}
        </button>
        {(["previous", "next"] as const).map((direction) => (
          <button
            key={direction}
            type="button"
            aria-label={direction === "previous" ? t.previousPhoto : t.nextPhoto}
            onClick={() => show(index + (direction === "previous" ? -1 : 1))}
            className={`absolute top-1/2 hidden size-8 -translate-y-1/2 place-items-center rounded-full bg-canvas-raised/90 text-canvas-ink shadow-overlay hover:bg-canvas-raised sm:grid ${direction === "previous" ? "left-2" : "right-2"}`}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
              <path
                d={direction === "previous" ? "m10 3.5-4.5 4.5 4.5 4.5" : "m6 3.5 4.5 4.5-4.5 4.5"}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
            </svg>
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-1.5">
        {photos.map((photo, photoIndex) => (
          <button
            key={photo}
            type="button"
            aria-label={t.photo(photoIndex + 1, photos.length, t.photoAlts[photoIndex]!)}
            aria-current={photoIndex === index}
            onClick={() => setIndex(photoIndex)}
            className="aspect-3/2 overflow-hidden rounded-tag border-2 border-transparent hover:opacity-85 aria-[current=true]:border-canvas-ink"
          >
            <img src={photo} alt="" className="size-full object-cover" />
          </button>
        ))}
      </div>
    </section>
  );
}
