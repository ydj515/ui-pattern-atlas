import type { ReactNode } from "react";

/**
 * Fixed-height canvas shared by catalog demos and interactive guides. `frame` fills the whole
 * window instead, for a demo opened on its own inside a viewport-sized frame.
 */
export function PreviewStage({
  children,
  overlay,
  busy,
  size = "standard",
}: {
  readonly children: ReactNode;
  readonly overlay?: ReactNode;
  readonly busy?: boolean;
  readonly size?: "standard" | "guide" | "frame";
}) {
  const height =
    size === "guide"
      ? "h-preview-guide-stacked md:h-preview-guide rounded-surface"
      : size === "frame"
        ? "h-dvh"
        : "h-preview rounded-surface";
  const padding = size === "guide" ? "p-3 md:p-6 lg:p-8" : "px-4 py-12 sm:px-10";
  return (
    <div className={`relative ${height} bg-canvas`}>
      {overlay}
      <div
        aria-busy={busy}
        className={`grid h-full place-items-center-safe overflow-auto ${padding}`}
      >
        {children}
      </div>
    </div>
  );
}
