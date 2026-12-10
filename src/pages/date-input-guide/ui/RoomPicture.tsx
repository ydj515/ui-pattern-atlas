/** The room, drawn: a city window, a double bed and a bedside lamp. */
export function RoomPicture({ label }: { readonly label: string }) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      className="h-36 w-full rounded-control bg-canvas md:h-auto md:aspect-[4/3]"
    >
      <rect x="0" y="232" width="400" height="68" className="fill-canvas-muted/25" />
      <rect x="34" y="36" width="150" height="128" rx="4" className="fill-canvas-raised" />
      <g className="fill-canvas-muted/45">
        <rect x="44" y="104" width="22" height="60" />
        <rect x="70" y="84" width="26" height="80" />
        <rect x="100" y="116" width="20" height="48" />
        <rect x="124" y="74" width="24" height="90" />
        <rect x="152" y="100" width="22" height="64" />
      </g>
      <path d="M109 36v128M34 100h150" className="stroke-canvas-muted/60" strokeWidth="3" />
      <rect
        x="34"
        y="36"
        width="150"
        height="128"
        rx="4"
        fill="none"
        className="stroke-canvas-muted/60"
        strokeWidth="4"
      />
      <rect x="132" y="196" width="46" height="44" rx="3" className="fill-canvas-muted/60" />
      <path d="M146 166h18l8 22h-34Z" className="fill-canvas-raised" />
      <path d="M155 188v8" className="stroke-canvas-muted" strokeWidth="3" />
      <rect x="206" y="112" width="176" height="74" rx="10" className="fill-canvas-ink/80" />
      <rect x="196" y="172" width="196" height="64" rx="8" className="fill-canvas-raised" />
      <rect x="216" y="156" width="70" height="26" rx="10" className="fill-canvas-raised" />
      <rect x="302" y="156" width="70" height="26" rx="10" className="fill-canvas-raised" />
      <rect x="196" y="196" width="196" height="40" rx="6" className="fill-canvas-muted/50" />
      <rect x="204" y="236" width="10" height="16" className="fill-canvas-ink/70" />
      <rect x="374" y="236" width="10" height="16" className="fill-canvas-ink/70" />
    </svg>
  );
}
