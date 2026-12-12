import { useEffect, useId, useRef, type KeyboardEvent } from "react";

import { useMessages } from "@/shared/i18n/messages";

export interface SizeOption {
  readonly size: number;
  readonly quantity: number;
  readonly label: string;
  /** Few pairs left, shown in the caution colour. */
  readonly low: boolean;
}

/**
 * A size list that opens below its trigger, as many shops do. Picking a row adds or removes that
 * size. Unlike a native select, each
 * row can carry its delivery date, and a sold-out row can offer a restock alert.
 */
export function SizeDropdown({
  options,
  chosen,
  open,
  alerts,
  arrival,
  onOpenChange,
  onPick,
  onToggleAlert,
}: {
  readonly options: readonly SizeOption[];
  readonly chosen: ReadonlySet<number>;
  readonly open: boolean;
  readonly alerts: ReadonlySet<number>;
  readonly arrival: (size: number) => string;
  readonly onOpenChange: (open: boolean) => void;
  readonly onPick: (size: number) => void;
  readonly onToggleAlert: (size: number) => void;
}) {
  const t = useMessages().shoeGuide;
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLUListElement>(null);

  useEffect(() => {
    if (!open) return;
    const rows = panel.current?.querySelectorAll<HTMLButtonElement>("button");
    // The chosen size, not a restock alert that is on.
    const current = panel.current?.querySelector<HTMLButtonElement>(
      '[data-size-pick][aria-pressed="true"]',
    );
    (current ?? rows?.[0])?.focus();
  }, [open]);

  function close() {
    onOpenChange(false);
    trigger.current?.focus();
  }

  function moveFocus(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const rows = Array.from(panel.current?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const index = rows.indexOf(document.activeElement as HTMLButtonElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    rows[Math.min(rows.length - 1, Math.max(0, index + step))]?.focus();
  }

  return (
    <div
      ref={root}
      className="relative mt-3"
      onBlur={(event) => {
        if (open && !root.current?.contains(event.relatedTarget)) onOpenChange(false);
      }}
    >
      <p className="mb-2 flex justify-between gap-2 text-caption text-canvas-muted">
        <span>{t.size}</span>
        <span>{t.fit}</span>
      </p>
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => onOpenChange(!open)}
        className="flex min-h-11 w-full items-center justify-between rounded-input border border-canvas-muted/50 bg-canvas-raised px-3 text-left text-body-sm text-canvas-ink"
      >
        <span>
          <span className="sr-only">{t.size} </span>
          {t.pick}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          className={`size-4 text-canvas-muted ${open ? "rotate-180" : ""}`}
        >
          <path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <ul
        ref={panel}
        id={panelId}
        hidden={!open}
        aria-label={t.size}
        onKeyDown={moveFocus}
        className="absolute inset-x-0 top-full z-10 mt-1 max-h-60 overflow-y-auto overscroll-contain rounded-input border border-canvas-muted/30 bg-canvas-raised shadow-overlay"
      >
        {options.map(({ size, quantity, label, low }) =>
          quantity === 0 ? (
            <li
              key={size}
              className="flex items-center justify-between gap-2 border-b border-canvas-muted/15 bg-canvas px-3 py-2.5 text-body-sm text-canvas-muted last:border-0"
            >
              <span>
                {size} ({t.soldOut})
              </span>
              <button
                type="button"
                aria-pressed={alerts.has(size)}
                aria-label={`${size} ${t.restock}`}
                onClick={() => onToggleAlert(size)}
                className="inline-flex min-h-9 items-center gap-1 rounded-control border border-canvas-muted/40 bg-canvas-raised px-2 text-caption text-canvas-ink aria-pressed:border-canvas-ink"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
                  <path
                    d="M4 11V7a4 4 0 0 1 8 0v4l1 1H3l1-1Zm2.5 2.5a1.5 1.5 0 0 0 3 0"
                    fill={alerts.has(size) ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.2"
                    strokeLinejoin="round"
                  />
                </svg>
                {alerts.has(size) ? t.restockOn : t.restock}
              </button>
            </li>
          ) : (
            <li key={size} className="border-b border-canvas-muted/15 last:border-0">
              <button
                type="button"
                data-size-pick
                aria-pressed={chosen.has(size)}
                onClick={() => {
                  onPick(size);
                  close();
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left hover:bg-canvas focus-visible:-outline-offset-2 aria-pressed:bg-canvas"
              >
                <span className="grid gap-0.5">
                  <span className="text-body-sm text-canvas-ink">
                    {size}
                    {label && (
                      <span
                        className={`ml-2 text-caption ${low ? "font-medium text-canvas-warning" : "text-canvas-muted"}`}
                      >
                        {label}
                      </span>
                    )}
                  </span>
                  <span className="text-caption font-medium text-canvas-ink">{arrival(size)}</span>
                </span>
                {chosen.has(size) && (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
                    <path
                      d="m3.5 8.5 3 3 6-7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                    />
                  </svg>
                )}
              </button>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
