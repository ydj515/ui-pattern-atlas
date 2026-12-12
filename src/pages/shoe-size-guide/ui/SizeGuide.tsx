import { useEffect, useId, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";

/** US and UK sizes for a length in mm, as sneaker size charts list them. */
export const usSize = (mm: number) => (mm - 180) / 10;
export const ukSize = (mm: number) => usSize(mm) - 0.5;

/** How much room a sneaker wants past the foot, in mm. */
const ROOM = 5;
const SHORTEST_FOOT = 200;
const LONGEST_FOOT = 310;

/**
 * The smallest size on offer that leaves room past this foot length, or null when the foot is
 * longer than every size on offer.
 */
export function sizeForFoot(foot: number, sizes: readonly number[]) {
  // The same fit as the chart: a size fits feet from 9 mm to 5 mm shorter than it.
  return sizes.find((size) => size >= foot + ROOM && foot >= size - 9) ?? null;
}

/**
 * The size guide the product page opens, as sneaker stores show one: a chart of the sizes on
 * offer in mm, US and UK, and a box that turns a measured foot length into the size to pick.
 * The suggestion can be picked from here, or, when it is sold out, set to a restock alert.
 */
export function SizeGuide({
  sizes,
  chosen,
  alerts,
  onPick,
  onAlert,
  onClose,
}: {
  readonly sizes: readonly { readonly size: number; readonly quantity: number }[];
  readonly chosen: ReadonlySet<number>;
  readonly alerts: ReadonlySet<number>;
  readonly onPick: (size: number) => void;
  readonly onAlert: (size: number) => void;
  readonly onClose: () => void;
}) {
  const t = useMessages().shoeGuide.sizeGuide;
  const title = useRef<HTMLHeadingElement>(null);
  const [foot, setFoot] = useState("");
  const [checked, setChecked] = useState(false);
  const id = useId();
  useEffect(() => title.current?.focus(), []);

  const length = Number(foot);
  const valid = /^\d{3}$/.test(foot) && length >= SHORTEST_FOOT && length <= LONGEST_FOOT;
  const suggestion = valid
    ? sizeForFoot(
        length,
        sizes.map((option) => option.size),
      )
    : null;
  const stock = sizes.find((option) => option.size === suggestion)?.quantity ?? 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={`${id}-title`}
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
        keepTabInside(event);
      }}
      className="absolute inset-0 z-30 flex flex-col bg-canvas-raised"
    >
      <header className="flex min-h-12 shrink-0 items-center gap-2 border-b border-canvas-muted/20 px-4">
        <h2
          id={`${id}-title`}
          ref={title}
          tabIndex={-1}
          className="text-body font-semibold outline-none"
        >
          {t.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="ml-auto min-h-10 px-2 text-body-sm text-canvas-muted hover:text-canvas-ink"
        >
          {t.close}
        </button>
      </header>
      <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-4 md:grid-cols-2 md:p-6">
        <section aria-labelledby={`${id}-find`} className="grid content-start gap-2">
          <h3 id={`${id}-find`} className="text-body-sm font-semibold">
            {t.findTitle}
          </h3>
          <p className="text-caption text-canvas-muted">{t.howTo}</p>
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              setChecked(true);
            }}
            className="flex items-end gap-2"
          >
            <label className="grid flex-1 gap-1 text-caption">
              {t.footLength}
              <input
                inputMode="numeric"
                autoComplete="off"
                value={foot}
                aria-invalid={checked && !valid ? true : undefined}
                aria-describedby={`${id}-result`}
                placeholder={t.footPlaceholder}
                onChange={(event) => {
                  setFoot(event.target.value.replace(/\D/g, "").slice(0, 3));
                  setChecked(false);
                }}
                className="min-h-11 rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm tabular-nums aria-invalid:border-canvas-danger"
              />
            </label>
            <button
              type="submit"
              className="min-h-11 rounded-control bg-canvas-ink px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
            >
              {t.find}
            </button>
          </form>
          <div id={`${id}-result`} role="status" className="min-h-16 text-body-sm">
            {checked &&
              (!valid ? (
                <p className="text-canvas-danger">{t.invalid}</p>
              ) : suggestion === null ? (
                <p>{t.noFit}</p>
              ) : (
                <div className="grid gap-2 rounded-control bg-canvas p-3">
                  <p>
                    {t.suggest(suggestion)}{" "}
                    <span className="text-canvas-muted">
                      {t.usUk(usSize(suggestion), ukSize(suggestion))}
                    </span>
                  </p>
                  {stock === 0 ? (
                    <button
                      type="button"
                      aria-pressed={alerts.has(suggestion)}
                      onClick={() => onAlert(suggestion)}
                      className="min-h-10 rounded-control border border-canvas-muted/50 px-3 text-body-sm hover:bg-canvas-raised aria-pressed:border-canvas-ink"
                    >
                      {t.soldOut(suggestion)}
                    </button>
                  ) : chosen.has(suggestion) ? (
                    <p className="text-canvas-success">{t.alreadyPicked}</p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPick(suggestion)}
                      className="min-h-10 rounded-control bg-canvas-ink px-3 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                    >
                      {t.pick(suggestion)}
                    </button>
                  )}
                </div>
              ))}
          </div>
        </section>
        <section aria-labelledby={`${id}-chart`} className="grid content-start gap-2">
          <h3 id={`${id}-chart`} className="text-body-sm font-semibold">
            {t.chartTitle}
          </h3>
          <table className="w-full text-center text-body-sm tabular-nums">
            <thead className="text-caption text-canvas-muted">
              <tr className="border-b border-canvas-muted/25">
                <th scope="col" className="py-1.5 font-medium">
                  mm
                </th>
                <th scope="col" className="py-1.5 font-medium">
                  US
                </th>
                <th scope="col" className="py-1.5 font-medium">
                  UK
                </th>
                <th scope="col" className="py-1.5 font-medium">
                  {t.footColumn}
                </th>
              </tr>
            </thead>
            <tbody>
              {sizes.map(({ size, quantity }) => (
                <tr
                  key={size}
                  aria-current={size === suggestion && checked ? "true" : undefined}
                  className="border-b border-canvas-muted/15 aria-[current]:bg-canvas aria-[current]:font-semibold"
                >
                  <th scope="row" className="py-1.5 font-medium">
                    {size}
                    {quantity === 0 && (
                      <span className="ml-1 text-caption font-normal text-canvas-muted">
                        {t.soldOutShort}
                      </span>
                    )}
                  </th>
                  <td>{usSize(size)}</td>
                  <td>{ukSize(size)}</td>
                  <td className="text-canvas-muted">{t.footRange(size - 9, size - ROOM)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
