import { useState, type ReactNode } from "react";

export interface CardStackProps {
  readonly title: string;
  /** Short line under the title, e.g. "사진 24장". */
  readonly meta: string;
  readonly href: string;
  /** Three previews, back to front. They are decoration; the title names the album. */
  readonly photos: readonly [ReactNode, ReactNode, ReactNode];
  /** Visible text of the button that fans the photos out on touch, e.g. "펼치기". */
  readonly spreadLabel: string;
  readonly onOpen?: (href: string) => void;
  /** Start with the button pressed and the photos fanned out. */
  readonly defaultSpread?: boolean;
}

// Back left, back right, front: how each photo rests and how it fans out.
const REST = ["rotate(-5deg)", "rotate(4deg)", "none"];
const SPREAD = [
  "translateX(-22%) rotate(-10deg)",
  "translateX(22%) rotate(10deg)",
  "translateY(-6px)",
];

/**
 * Album card whose three overlapping photos fan out when the pointer rests on it or its link
 * has focus, previewing what is inside. Touch has no hover, so a small button fans
 * them out and back (aria-pressed). The title link opens the album and covers the card.
 * With reduced motion the photos change place without moving.
 */
export function CardStack({
  title,
  meta,
  href,
  photos,
  spreadLabel,
  onOpen,
  defaultSpread = false,
}: CardStackProps) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(defaultSpread);
  const spread = hovered || focused || pinned;

  return (
    <article
      data-spread={spread || undefined}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      className="relative rounded-2xl border border-slate-200 bg-white p-3"
    >
      <div aria-hidden="true" className="relative h-28">
        {photos.map((photo, index) => (
          <div
            key={index}
            className="absolute inset-x-7 inset-y-2 origin-bottom overflow-hidden rounded-lg shadow-md ring-2 ring-white transition-transform duration-300 ease-out motion-reduce:transition-none"
            style={{ transform: (spread ? SPREAD : REST)[index] }}
          >
            {photo}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-slate-900">
            <a
              href={href}
              onClick={(event) => {
                if (!onOpen) return;
                event.preventDefault();
                onOpen(href);
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              className="rounded-sm after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-blue-600"
            >
              {title}
            </a>
          </h3>
          <p className="text-xs text-slate-500">{meta}</p>
        </div>
        <button
          type="button"
          aria-label={`${title} ${spreadLabel}`}
          aria-pressed={pinned}
          onClick={() => setPinned((value) => !value)}
          className="relative z-10 shrink-0 rounded-full border border-slate-300 bg-white px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
        >
          {spreadLabel}
        </button>
      </div>
    </article>
  );
}
