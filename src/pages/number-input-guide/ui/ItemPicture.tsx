import type { Item } from "@/pages/number-input-guide/model/cart";

/** The products, drawn: a black gel pen and a spiral notebook. */
export function ItemPicture({ item, label }: { readonly item: Item; readonly label: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 80 80"
      className="size-16 shrink-0 rounded-control bg-canvas md:size-20"
    >
      {item === "pen" ? (
        <g transform="rotate(-35 40 40)">
          <rect x="12" y="35" width="44" height="10" rx="3" className="fill-canvas-ink/85" />
          <rect x="30" y="33" width="20" height="3" rx="1.5" className="fill-canvas-muted" />
          <rect x="56" y="36" width="6" height="8" className="fill-canvas-muted/70" />
          <path d="M62 36l7 4-7 4Z" className="fill-canvas-muted" />
          <rect x="9" y="36" width="4" height="8" rx="1.5" className="fill-canvas-ink/60" />
        </g>
      ) : (
        <g>
          <rect x="22" y="16" width="40" height="50" rx="3" className="fill-canvas-raised" />
          <rect
            x="22"
            y="16"
            width="40"
            height="50"
            rx="3"
            fill="none"
            className="stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path
            d="M30 30h24M30 38h24M30 46h24M30 54h16"
            className="stroke-canvas-muted/60"
            strokeWidth="1.5"
          />
          <g className="fill-canvas-ink/70">
            {[20, 28, 36, 44, 52, 60].map((y) => (
              <rect key={y} x="18" y={y - 1.5} width="8" height="3" rx="1.5" />
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}
