import type { ReactNode } from "react";
export function ScrollShadows({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="max-h-36 overflow-y-auto overscroll-contain rounded-xl border border-slate-200 focus-visible:outline-indigo-600"
      style={{
        background:
          "linear-gradient(white 40%,transparent) top / 100% 32px local no-repeat,linear-gradient(transparent,white 60%) bottom / 100% 32px local no-repeat,linear-gradient(rgb(15 23 42 / 0.28),transparent) top / 100% 12px scroll no-repeat,linear-gradient(transparent,rgb(15 23 42 / 0.28)) bottom / 100% 12px scroll no-repeat,white",
      }}
    >
      {children}
    </div>
  );
}
