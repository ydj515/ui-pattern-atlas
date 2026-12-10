import type { ReactNode } from "react";

/** Fixed-height canvas shared by catalog demos and interactive guides. */
export function PreviewStage({
  children,
  overlay,
  busy,
  size = "standard",
}: {
  readonly children: ReactNode;
  readonly overlay?: ReactNode;
  readonly busy?: boolean;
  readonly size?: "standard" | "guide";
}) {
  const height = size === "guide" ? "h-preview-guide-stacked md:h-preview-guide" : "h-preview";
  const padding = size === "guide" ? "p-3 md:p-6 lg:p-8" : "px-4 py-12 sm:px-10";
  return (
    <div className={`relative ${height} rounded-surface bg-canvas`}>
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
