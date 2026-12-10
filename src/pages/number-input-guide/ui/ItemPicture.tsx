import type { Item } from "@/pages/number-input-guide/model/cart";

/** The products, drawn: a canned latte and a pouch of mixed nuts. */
export function ItemPicture({ item, label }: { readonly item: Item; readonly label: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 80 80"
      className="size-16 shrink-0 rounded-control bg-canvas md:size-20"
    >
      {item === "coffee" ? (
        <g>
          <rect x="27" y="17" width="26" height="48" rx="4" className="fill-canvas-ink/85" />
          <rect x="29" y="14" width="22" height="5" rx="2" className="fill-canvas-muted" />
          <rect x="29" y="62" width="22" height="4" rx="2" className="fill-canvas-muted" />
          <rect x="27" y="30" width="26" height="20" className="fill-canvas-raised" />
          <circle cx="40" cy="40" r="5.5" className="fill-canvas-muted/70" />
          <path d="M37 38.5h6v3a3 3 0 0 1-6 0Z" className="fill-canvas-raised" />
        </g>
      ) : (
        <g>
          <path d="M24 22h32l4 44H20Z" className="fill-canvas-raised" />
          <path
            d="M24 22h32l4 44H20Z"
            fill="none"
            className="stroke-canvas-muted"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M24 27h32" className="stroke-canvas-muted" strokeWidth="1.5" />
          <rect x="29" y="38" width="22" height="18" rx="3" className="fill-canvas" />
          <g className="fill-canvas-ink/60">
            <ellipse cx="34" cy="44" rx="3" ry="2.2" />
            <ellipse cx="41" cy="47" rx="3" ry="2.2" transform="rotate(25 41 47)" />
            <ellipse cx="46" cy="43" rx="2.6" ry="2" />
            <circle cx="36" cy="51" r="2" />
            <ellipse cx="45" cy="51.5" rx="3" ry="2" transform="rotate(-20 45 51.5)" />
          </g>
        </g>
      )}
    </svg>
  );
}
