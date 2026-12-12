import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { NumberStepper } from "@/shared/ui/patterns/number-stepper/NumberStepper";

import type { OrderLine, Receipt } from "@/pages/shoe-size-guide/ui/OrderScreens";

/** Where an order goes: a saved place or one added on the address screen. */
export interface Address {
  readonly label: string;
  readonly name: string;
  readonly line: string;
  readonly phone: string;
}

const field =
  "mt-1 h-10 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm text-canvas-ink placeholder:text-canvas-muted focus:border-canvas-ink focus:outline-none aria-invalid:border-2 aria-invalid:border-canvas-danger";

/** Puts dashes in a Korean mobile number as it is typed: 010-1234-5678. */
function phoneText(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, digits.length - 4)}-${digits.slice(-4)}`;
}

/**
 * The address screen the order sheet's "Change" opens: the saved addresses to pick from, and a
 * form for a new one, which is checked before it is used.
 */
export function AddressBook({
  addresses,
  chosen,
  onCancel,
  onChoose,
}: {
  readonly addresses: readonly Address[];
  readonly chosen: number;
  readonly onCancel: () => void;
  readonly onChoose: (index: number, added?: Address) => void;
}) {
  const t = useMessages().shoeGuide;
  const [picked, setPicked] = useState(chosen);
  const [adding, setAdding] = useState(false);
  const [values, setValues] = useState({ name: "", phone: "", line: "", detail: "" });
  const [tried, setTried] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const problems = {
    name: values.name.trim() ? "" : t.addressErrors.name,
    phone: /^01\d{8,9}$/.test(values.phone.replace(/\D/g, "")) ? "" : t.addressErrors.phone,
    line: values.line.trim() ? "" : t.addressErrors.line,
  };
  const set = (key: keyof typeof values, value: string) => setValues({ ...values, [key]: value });

  return (
    <div className="flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
      <header className="flex min-h-12 shrink-0 items-center gap-1 border-b border-canvas-muted/20 px-2">
        <button
          type="button"
          aria-label={t.cancelAddress}
          onClick={onCancel}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <BackIcon />
        </button>
        <h2 ref={heading} tabIndex={-1} className="text-body font-semibold outline-none">
          {t.addressBook}
        </h2>
      </header>
      <form
        ref={form}
        noValidate
        aria-label={t.addressBook}
        onSubmit={(event) => {
          event.preventDefault();
          if (!adding) {
            onChoose(picked);
            return;
          }
          setTried(true);
          const first = (Object.keys(problems) as (keyof typeof problems)[]).find(
            (key) => problems[key],
          );
          if (first) {
            form.current?.querySelector<HTMLInputElement>(`[name="address-${first}"]`)?.focus();
            return;
          }
          const detail = values.detail.trim();
          onChoose(addresses.length, {
            label: t.newAddressLabel,
            name: values.name.trim(),
            phone: values.phone,
            line: detail ? `${values.line.trim()}, ${detail}` : values.line.trim(),
          });
        }}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="min-h-0 flex-1 overflow-y-auto p-4 md:px-6">
          {!adding && (
            <fieldset>
              <legend className="sr-only">{t.addressList}</legend>
              <div className="grid gap-2">
                {addresses.map((address, index) => (
                  <label
                    key={`${address.label}-${index}`}
                    className="flex cursor-pointer gap-3 rounded-control border border-canvas-muted/40 p-3 has-checked:border-canvas-ink has-checked:bg-canvas"
                  >
                    <input
                      type="radio"
                      name="ship-address"
                      checked={picked === index}
                      onChange={() => setPicked(index)}
                      className="mt-1 size-4 shrink-0 accent-canvas-ink"
                    />
                    <span className="grid min-w-0 text-body-sm">
                      <span className="font-semibold">
                        {address.label}
                        {index === 0 && (
                          <span className="ml-2 text-caption font-normal text-canvas-muted">
                            {t.defaultAddress}
                          </span>
                        )}
                      </span>
                      <span>{address.name}</span>
                      <span className="text-caption text-canvas-muted">{address.line}</span>
                      <span className="text-caption text-canvas-muted">{address.phone}</span>
                    </span>
                  </label>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setAdding(true);
                  requestAnimationFrame(() =>
                    form.current?.querySelector<HTMLInputElement>('[name="address-name"]')?.focus(),
                  );
                }}
                className="mt-3 min-h-11 w-full rounded-control border border-dashed border-canvas-muted/60 text-body-sm font-medium hover:bg-canvas"
              >
                + {t.newAddress}
              </button>
            </fieldset>
          )}
          {adding && (
            <fieldset className="grid gap-3">
              <legend className="text-body-sm font-semibold">{t.newAddress}</legend>
              {(
                [
                  ["name", t.recipient, "", "name"],
                  ["phone", t.recipientPhone, t.addresses[0]!.phone, "tel"],
                  ["line", t.addressLine, t.addressLinePlaceholder, "street-address"],
                  ["detail", t.addressDetail, t.addressDetailPlaceholder, "address-line2"],
                ] as const
              ).map(([key, label, placeholder, autoComplete]) => {
                const problem = key === "detail" ? "" : tried ? problems[key] : "";
                return (
                  <div key={key}>
                    <label className="block text-caption font-medium text-canvas-muted">
                      {label}
                      <input
                        name={`address-${key}`}
                        type={key === "phone" ? "tel" : "text"}
                        inputMode={key === "phone" ? "numeric" : undefined}
                        autoComplete={autoComplete}
                        placeholder={placeholder}
                        value={values[key]}
                        aria-invalid={Boolean(problem)}
                        aria-describedby={problem ? `address-${key}-error` : undefined}
                        onChange={(event) =>
                          set(
                            key,
                            key === "phone" ? phoneText(event.target.value) : event.target.value,
                          )
                        }
                        className={field}
                      />
                    </label>
                    {problem && (
                      <p
                        id={`address-${key}-error`}
                        className="mt-1 text-caption font-medium text-canvas-danger"
                      >
                        {problem}
                      </p>
                    )}
                  </div>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setTried(false);
                }}
                className="min-h-9 justify-self-start text-caption text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
              >
                {t.addressList}
              </button>
            </fieldset>
          )}
        </div>
        <div className="shrink-0 border-t border-canvas-muted/20 p-3">
          <button
            type="submit"
            className="min-h-12 w-full rounded-control bg-canvas-ink px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85"
          >
            {t.useAddress}
          </button>
        </div>
      </form>
    </div>
  );
}

/** The cart the header opens: each size with its quantity, a way to take it out, and the total. */
export function CartScreen({
  lines,
  unitPrice,
  stockOf,
  onQuantity,
  onRemove,
  onBack,
  onOrder,
}: {
  readonly lines: readonly OrderLine[];
  readonly unitPrice: number;
  readonly stockOf: (size: number) => number;
  readonly onQuantity: (size: number, quantity: number) => void;
  readonly onRemove: (size: number) => void;
  readonly onBack: () => void;
  readonly onOrder: () => void;
}) {
  const t = useMessages().shoeGuide;
  const heading = useRef<HTMLHeadingElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const pairs = lines.reduce((sum, line) => sum + line.quantity, 0);

  /** Takes a size out; the focus moves to the next size's remove button, or the heading. */
  function remove(size: number, index: number) {
    onRemove(size);
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll<HTMLButtonElement>("[data-remove]");
      const next = buttons?.[Math.min(index, buttons.length - 1)];
      (next ?? heading.current)?.focus();
    });
  }

  return (
    <div className="flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
      <header className="flex min-h-12 shrink-0 items-center gap-1 border-b border-canvas-muted/20 px-2">
        <button
          type="button"
          aria-label={t.backToProduct}
          onClick={onBack}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <BackIcon />
        </button>
        <h2 ref={heading} tabIndex={-1} className="text-body font-semibold outline-none">
          {t.cartTitle}
        </h2>
      </header>
      {lines.length === 0 ? (
        <div className="grid flex-1 place-items-center p-8 text-center">
          <div>
            <p className="text-body-sm text-canvas-muted">{t.cartEmpty}</p>
            <button
              type="button"
              onClick={onBack}
              className="mt-4 min-h-11 rounded-control border border-canvas-muted/50 px-4 text-body-sm font-medium hover:bg-canvas"
            >
              {t.keepShopping}
            </button>
          </div>
        </div>
      ) : (
        <>
          <ul ref={list} className="min-h-0 flex-1 divide-y divide-canvas-muted/15 overflow-y-auto">
            {lines.map((line, index) => (
              <li key={line.size} className="flex gap-3 p-4 md:px-6">
                <span
                  aria-hidden="true"
                  className="grid size-16 shrink-0 place-items-center rounded-control bg-canvas text-canvas-muted"
                >
                  <svg viewBox="0 0 32 32" className="size-10">
                    <path
                      d="M4 21c0-3 1-7 3-9l4 2c2 1 4 1 5 0l3 2c3 2 6 2 8 3 1 .5 1 2 0 2.5H5c-.6 0-1-.4-1-.5Z"
                      fill="currentColor"
                      opacity="0.35"
                    />
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-body-sm font-medium">{t.product}</p>
                      <p className="text-caption text-canvas-muted">
                        {t.color} · {line.size} mm
                      </p>
                      <p className="text-caption text-canvas-success">{line.arrival}</p>
                    </div>
                    <button
                      type="button"
                      data-remove=""
                      aria-label={t.removeLine(line.size)}
                      onClick={() => remove(line.size, index)}
                      className="-m-1 grid size-9 shrink-0 place-items-center rounded-control text-canvas-muted hover:bg-canvas hover:text-canvas-ink"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
                        <path d="m5 5 10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" />
                      </svg>
                    </button>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 [&_button]:size-8 [&_input]:h-8 [&_input]:w-9 [&_label]:sr-only [&_label+div]:mt-0">
                    <NumberStepper
                      label={t.cartLineQuantity(line.size)}
                      decreaseLabel={t.decrease}
                      increaseLabel={t.increase}
                      min={1}
                      max={Math.max(1, stockOf(line.size))}
                      value={line.quantity}
                      onChange={(value) => onQuantity(line.size, value)}
                    />
                    <span className="text-body-sm font-semibold whitespace-nowrap tabular-nums">
                      {t.price(unitPrice * line.quantity)}
                    </span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="shrink-0 border-t border-canvas-muted/20 p-3">
            <dl className="grid gap-0.5 px-1 text-body-sm">
              <div className="flex justify-between">
                <dt className="text-canvas-muted">{t.cartSubtotal}</dt>
                <dd className="font-semibold tabular-nums">{t.price(unitPrice * pairs)}</dd>
              </div>
            </dl>
            <p className="mb-2 px-1 text-right text-caption text-canvas-success">
              {t.freeShipping}
            </p>
            <button
              type="button"
              onClick={onOrder}
              className="min-h-12 w-full rounded-control bg-canvas-ink px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85"
            >
              {t.orderCart(pairs)}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * The order page from the confirmation: where the order stands, where it goes and what was paid,
 * and cancelling it, which asks why first and says when the money comes back.
 */
export function OrderDetail({
  lines,
  receipt,
  cancelled,
  onBack,
  onCancel,
}: {
  readonly lines: readonly OrderLine[];
  readonly receipt: Receipt;
  readonly cancelled: boolean;
  readonly onBack: () => void;
  readonly onCancel: () => void;
}) {
  const t = useMessages().shoeGuide;
  const o = t.order;
  const [asking, setAsking] = useState(false);
  const [reason, setReason] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  useEffect(() => heading.current?.focus(), []);
  useEffect(() => {
    if (asking) keepButton.current?.focus();
  }, [asking]);

  function close() {
    setAsking(false);
    requestAnimationFrame(() => cancelButton.current?.focus());
  }

  return (
    <div className="relative flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
      <header
        inert={asking}
        className="flex min-h-12 shrink-0 items-center gap-1 border-b border-canvas-muted/20 px-2"
      >
        <button
          type="button"
          aria-label={t.backToDone}
          onClick={onBack}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <BackIcon />
        </button>
        <h2 ref={heading} tabIndex={-1} className="text-body font-semibold outline-none">
          {t.orderDetail}
        </h2>
      </header>
      <div
        inert={asking}
        className="min-h-0 flex-1 divide-y divide-canvas-muted/15 overflow-y-auto"
      >
        <section aria-labelledby="order-status" className="p-4 md:px-6">
          <h3 id="order-status" className="text-caption text-canvas-muted">
            {t.orderNumber}
          </h3>
          <p className="mt-1 text-body font-semibold">
            {cancelled ? t.cancelled : t.orderSteps[0]}
          </p>
          {cancelled ? (
            <p role="status" className="mt-1 text-caption text-canvas-muted">
              {t.refund(t.price(receipt.paid))}
            </p>
          ) : (
            <ol aria-label={t.orderStatus} className="mt-3 grid grid-cols-4 gap-1 text-center">
              {t.orderSteps.map((step, index) => (
                <li
                  key={step}
                  aria-current={index === 0 ? "step" : undefined}
                  className="grid gap-1 text-caption text-canvas-muted aria-[current]:font-semibold aria-[current]:text-canvas-ink"
                >
                  <span
                    aria-hidden="true"
                    className={`h-1 rounded-full ${index === 0 ? "bg-canvas-ink" : "bg-canvas-muted/25"}`}
                  />
                  {step}
                </li>
              ))}
            </ol>
          )}
        </section>
        <section aria-labelledby="order-lines" className="p-4 md:px-6">
          <h3 id="order-lines" className="text-body-sm font-semibold">
            {t.orderItems(lines.reduce((sum, line) => sum + line.quantity, 0))}
          </h3>
          <ul className="mt-2 grid gap-1 text-body-sm">
            {lines.map((line) => (
              <li key={line.size} className="flex justify-between gap-3">
                <span>{t.lineSummary(line.size, line.quantity)}</span>
                <span className={cancelled ? "text-canvas-muted" : "text-canvas-success"}>
                  {cancelled ? t.cancelled : line.arrival}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="order-ship" className="p-4 md:px-6">
          <h3 id="order-ship" className="text-body-sm font-semibold">
            {t.shipTo}
          </h3>
          <p className="mt-1 text-body-sm">{receipt.address.name}</p>
          <p className="text-caption text-canvas-muted">{receipt.address.line}</p>
          <p className="text-caption text-canvas-muted">{receipt.address.phone}</p>
        </section>
        <dl className="grid gap-1 p-4 text-body-sm md:px-6">
          <div className="flex justify-between gap-3">
            <dt className="text-canvas-muted">{t.payTotal}</dt>
            <dd className="font-semibold tabular-nums">{t.price(receipt.paid)}</dd>
          </div>
          {receipt.discount > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-canvas-muted">{o.saved}</dt>
              <dd className="tabular-nums">{t.price(receipt.discount)}</dd>
            </div>
          )}
        </dl>
      </div>
      {!cancelled && (
        <div inert={asking} className="shrink-0 border-t border-canvas-muted/20 p-3">
          <button
            ref={cancelButton}
            type="button"
            onClick={() => setAsking(true)}
            className="min-h-12 w-full rounded-control border border-canvas-muted/50 px-4 text-body-sm font-medium hover:bg-canvas"
          >
            {t.cancelOrder}
          </button>
        </div>
      )}
      {asking && (
        <div
          className="absolute inset-0 z-20 grid place-items-center bg-canvas-ink/40 p-4"
          onKeyDown={(event) => {
            if (event.key === "Escape") close();
            keepTabInside(event);
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="cancel-title"
            aria-describedby="cancel-body"
            className="w-full max-w-sm rounded-surface bg-canvas-raised p-5"
          >
            <h3 id="cancel-title" className="text-body font-semibold">
              {t.cancelTitle}
            </h3>
            <p id="cancel-body" className="mt-1 text-body-sm text-canvas-muted">
              {t.cancelBody}
            </p>
            <label className="mt-3 block text-caption font-medium text-canvas-muted">
              {t.cancelReason}
              <select
                value={reason}
                onChange={(event) => setReason(Number(event.target.value))}
                className={field}
              >
                {t.cancelReasons.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                ref={keepButton}
                type="button"
                onClick={close}
                className="min-h-11 rounded-control border border-canvas-muted/50 text-body-sm font-medium hover:bg-canvas"
              >
                {t.keepOrder}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAsking(false);
                  onCancel();
                  requestAnimationFrame(() => heading.current?.focus());
                }}
                className="min-h-11 rounded-control bg-canvas-danger text-body-sm font-semibold text-canvas-raised hover:bg-canvas-danger/85"
              >
                {t.confirmCancel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
      <path d="m12.5 4-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}
