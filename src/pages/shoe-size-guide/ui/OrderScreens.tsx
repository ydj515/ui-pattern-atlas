import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";

import { AddressBook, type Address } from "@/pages/shoe-size-guide/ui/AfterOrder";

type Pay = "card" | "bank" | "easy";
const PAYS: readonly Pay[] = ["card", "bank", "easy"];
/** The face colour of each saved card, in the order of their names. */
const CARD_FACES = ["bg-canvas-market", "bg-canvas-bank", "bg-canvas-music", "bg-canvas-office"];

export interface SavedCard {
  readonly name: string;
  readonly kind: "check" | "credit";
  readonly last: string;
  readonly benefit: string;
}

/** The demo's today, for telling an expired card. */
const THIS_MONTH = { year: 2026, month: 12 };

/** What the order came to, for the page after paying. */
export interface Receipt {
  readonly paid: number;
  readonly discount: number;
  readonly request: string;
  readonly address: Address;
  /** The pairs paid for, as they stood when the pay button was pressed. */
  readonly lines: readonly OrderLine[];
}

/** Points the shopper holds, and the share of what is paid that comes back as points. */
const POINTS_HELD = 3_200;
const POINTS_BACK = 0.01;

/** What a coupon takes off this many won, rounded down to 10 won. */
function couponDiscount(
  coupon: { readonly amount?: number; readonly rate?: number; readonly cap?: number },
  total: number,
) {
  const off = coupon.amount ?? Math.min(coupon.cap ?? Infinity, total * (coupon.rate ?? 0));
  return Math.floor(Math.min(off, total) / 10) * 10;
}

export interface OrderLine {
  readonly size: number;
  readonly quantity: number;
  readonly arrival: string;
}

/**
 * The order sheet that "Buy" opens, as fashion stores lay it out: where it goes, what is in it,
 * how to pay, and the total on the pay button. Sizes that arrive on different days ship apart.
 */
export function OrderSheet({
  lines,
  unitPrice,
  backLabel,
  onBack,
  onPaid,
}: {
  readonly lines: readonly OrderLine[];
  readonly unitPrice: number;
  readonly backLabel: string;
  readonly onBack: () => void;
  readonly onPaid: (receipt: Receipt) => void;
}) {
  const t = useMessages().shoeGuide;
  const o = t.order;
  const [pay, setPay] = useState<Pay>("card");
  // Where to leave the parcel: one of the usual notes, or one typed in.
  const [request, setRequest] = useState(0);
  const [note, setNote] = useState("");
  const [couponIndex, setCouponIndex] = useState(-1);
  const [pointsText, setPointsText] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const agreeBox = useRef<HTMLInputElement>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [installment, setInstallment] = useState(0);
  // Cards added on the add-card screen, after the saved ones, and whether that screen is open.
  const [added, setAdded] = useState<readonly SavedCard[]>([]);
  const [adding, setAdding] = useState(false);
  // Where it goes: a saved address or one added here, and whether the address screen is open.
  const [addressIndex, setAddressIndex] = useState(0);
  const [newAddresses, setNewAddresses] = useState<readonly Address[]>([]);
  const [choosingAddress, setChoosingAddress] = useState(false);
  const changeAddress = useRef<HTMLButtonElement>(null);
  const addresses: readonly Address[] = [...t.addresses, ...newAddresses];
  const address = addresses[addressIndex]!;
  const cards: readonly SavedCard[] = [...t.cards, ...added];
  const strip = useRef<HTMLDivElement>(null);
  const settle = useRef<ReturnType<typeof setTimeout>>(undefined);
  const card = cards[cardIndex]!;
  const heading = useRef<HTMLHeadingElement>(null);
  const pairs = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = unitPrice * pairs;
  const coupon = o.coupons[couponIndex];
  const discount = coupon ? couponDiscount(coupon, total) : 0;
  // Points go no further than what is held and what is left to pay.
  const pointsLimit = Math.min(POINTS_HELD, total - discount);
  const points = Math.min(Number(pointsText) || 0, pointsLimit);
  const payable = total - discount - points;
  const custom = request === o.requests.length - 1;
  const requestText = custom ? note.trim() : o.requests[request]!;
  const shipments = new Set(lines.map((line) => line.arrival)).size;

  useEffect(() => heading.current?.focus(), []);
  useEffect(() => () => clearTimeout(settle.current), []);

  // What is being paid, fixed when the pay button is pressed; while it is set, the sheet waits.
  const [paid, setPaid] = useState<Receipt | null>(null);
  const paying = paid !== null;
  useEffect(() => {
    if (!paid) return;
    const timer = setTimeout(() => onPaid(paid), 900);
    return () => clearTimeout(timer);
  }, [paid, onPaid]);

  // If the stock takes away every pair before paying, there is nothing left to pay for.
  useEffect(() => {
    if (!paying && lines.length === 0) onBack();
  }, [paying, lines.length, onBack]);

  /** Pays once the order is agreed to; otherwise says so at the box, which takes the focus. */
  function submit() {
    if (lines.length === 0) return;
    setTried(true);
    if (!agreed) {
      agreeBox.current?.focus();
      return;
    }
    setPaid({ paid: payable, discount: discount + points, request: requestText, address, lines });
  }

  // Back from adding a card, the strip shows the new card and it takes the focus; back without
  // one, the add button the screen was opened from takes it.
  const addCardButton = useRef<HTMLButtonElement>(null);
  const cardJustAdded = useRef(false);
  useEffect(() => {
    if (adding || !cardJustAdded.current) return;
    cardJustAdded.current = false;
    const element = strip.current;
    const index = t.cards.length + added.length - 1;
    const tile = element?.children[index] as HTMLElement | undefined;
    if (!element || !tile) return;
    element.scrollTo?.({ left: tile.offsetLeft + tile.offsetWidth / 2 - element.clientWidth / 2 });
    tile.focus();
  }, [adding, added.length, t.cards.length]);

  if (choosingAddress) {
    return (
      <AddressBook
        addresses={addresses}
        chosen={addressIndex}
        onCancel={() => {
          setChoosingAddress(false);
          requestAnimationFrame(() => changeAddress.current?.focus());
        }}
        onChoose={(index, newAddress) => {
          if (newAddress) setNewAddresses([...newAddresses, newAddress]);
          setAddressIndex(index);
          setChoosingAddress(false);
          requestAnimationFrame(() => changeAddress.current?.focus());
        }}
      />
    );
  }

  if (adding) {
    return (
      <AddCard
        onCancel={() => {
          setAdding(false);
          requestAnimationFrame(() => addCardButton.current?.focus());
        }}
        onAdd={(card) => {
          cardJustAdded.current = true;
          setAdded([...added, card]);
          setCardIndex(cards.length);
          setInstallment(0);
          setAdding(false);
        }}
      />
    );
  }

  /** Picks a saved card and slides it to the middle of the strip. */
  function pickCard(index: number) {
    const next = Math.max(0, Math.min(cards.length - 1, index));
    setCardIndex(next);
    if (cards[next]!.kind === "check") setInstallment(0);
    // Scrolls only the strip: scrollIntoView would also move the page around it.
    const element = strip.current;
    const card = element?.children[next] as HTMLElement | undefined;
    if (element && card) {
      element.scrollTo?.({
        left: card.offsetLeft + card.offsetWidth / 2 - element.clientWidth / 2,
        behavior: "smooth",
      });
    }
  }

  /** Swiping the strip picks the card that comes to rest in the middle, as pay apps do. */
  function onStripScroll() {
    // Waits for the strip to come to rest, so a slide on its way to a card does not pick the
    // ones it passes.
    clearTimeout(settle.current);
    settle.current = setTimeout(settleStrip, 120);
  }

  function settleStrip() {
    const element = strip.current;
    if (!element) return;
    const middle = element.scrollLeft + element.clientWidth / 2;
    let nearest = cardIndex;
    let distance = Infinity;
    Array.from(element.children).forEach((child, index) => {
      const box = child as HTMLElement;
      const gap = Math.abs(box.offsetLeft + box.offsetWidth / 2 - middle);
      if (gap < distance) {
        distance = gap;
        nearest = index;
      }
    });
    // The add-card tile at the end picks nothing when it stops in the middle.
    if (nearest !== cardIndex && nearest < cards.length) {
      setCardIndex(nearest);
      if (cards[nearest]!.kind === "check") setInstallment(0);
    }
  }

  return (
    <div className="flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
      <header className="flex min-h-12 shrink-0 items-center gap-1 border-b border-canvas-muted/20 px-2">
        <button
          type="button"
          aria-label={backLabel}
          onClick={onBack}
          disabled={paying}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <BackIcon />
        </button>
        <h2 ref={heading} tabIndex={-1} className="text-body font-semibold outline-none">
          {t.orderSheet}
        </h2>
      </header>
      <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1fr_18rem]">
        <div className="min-w-0 divide-y divide-canvas-muted/15">
          <section aria-labelledby="ship-to" className="p-4 md:px-6">
            <div className="flex items-center justify-between gap-2">
              <h3 id="ship-to" className="text-body-sm font-semibold">
                {t.shipTo}
                <span className="ml-2 text-caption font-normal text-canvas-muted">
                  {addressIndex === 0 ? t.defaultAddress : address.label}
                </span>
              </h3>
              <button
                ref={changeAddress}
                type="button"
                aria-label={t.changeAddressLabel}
                disabled={paying}
                onClick={() => setChoosingAddress(true)}
                className="min-h-9 rounded-control border border-canvas-muted/50 px-3 text-caption font-medium hover:bg-canvas"
              >
                {t.changeAddress}
              </button>
            </div>
            <p className="mt-2 text-body-sm">{address.name}</p>
            <p className="text-caption text-canvas-muted">{address.line}</p>
            <p className="text-caption text-canvas-muted">{address.phone}</p>
            <label className="mt-3 grid gap-1 text-caption text-canvas-muted">
              {o.requestLabel}
              <select
                value={request}
                onChange={(event) => setRequest(Number(event.target.value))}
                className="min-h-10 rounded-control border border-canvas-muted/50 bg-canvas-raised px-2 text-body-sm text-canvas-ink"
              >
                {o.requests.map((label, index) => (
                  <option key={label} value={index}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            {custom && (
              <div className="mt-2 grid gap-1 text-caption text-canvas-muted">
                <label className="grid">
                  <span className="sr-only">{o.noteLabel}</span>
                  <textarea
                    value={note}
                    maxLength={NOTE_MAX}
                    rows={2}
                    placeholder={o.notePlaceholder}
                    aria-describedby="note-count"
                    onChange={(event) => setNote(event.target.value)}
                    className="resize-none rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 py-2 text-body-sm text-canvas-ink"
                  />
                </label>
                <span id="note-count" className="justify-self-end tabular-nums">
                  {o.noteCount(note.length, NOTE_MAX)}
                </span>
              </div>
            )}
          </section>
          <section aria-labelledby="order-items" className="p-4 md:px-6">
            <h3 id="order-items" className="text-body-sm font-semibold">
              {t.orderItems(pairs)}
            </h3>
            {shipments > 1 && (
              <p className="mt-1 text-caption text-canvas-warning">{t.splitShipping}</p>
            )}
            <ul className="mt-2 grid gap-2">
              {lines.map((line) => (
                <li key={line.size} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-control bg-canvas"
                  >
                    <ShoeIcon />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-body-sm">{t.product}</p>
                    <p className="text-caption text-canvas-muted">
                      {t.lineSummary(line.size, line.quantity)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-body-sm font-medium tabular-nums">
                      {t.price(unitPrice * line.quantity)}
                    </p>
                    <p className="text-caption text-canvas-success">{line.arrival}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="discounts" className="grid gap-3 p-4 md:px-6">
            <h3 id="discounts" className="text-body-sm font-semibold">
              {o.discounts}
            </h3>
            <label className="grid gap-1 text-caption text-canvas-muted">
              {o.couponLabel(o.coupons.length)}
              <select
                value={couponIndex}
                onChange={(event) => setCouponIndex(Number(event.target.value))}
                className="min-h-10 rounded-control border border-canvas-muted/50 bg-canvas-raised px-2 text-body-sm text-canvas-ink"
              >
                <option value={-1}>{o.noCoupon}</option>
                {o.coupons.map((item, index) => (
                  <option key={item.label} value={index}>
                    {o.couponOption(item.label, couponDiscount(item, total))}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-1">
              <label htmlFor="order-points" className="text-caption text-canvas-muted">
                {o.pointsLabel(POINTS_HELD)}
              </label>
              <div className="flex gap-2">
                <input
                  id="order-points"
                  inputMode="numeric"
                  autoComplete="off"
                  value={pointsText}
                  aria-describedby="points-note"
                  onChange={(event) => setPointsText(event.target.value.replace(/\D/g, ""))}
                  onBlur={() => setPointsText(points ? String(points) : "")}
                  className="min-h-10 min-w-0 flex-1 rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-right text-body-sm tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setPointsText(String(pointsLimit))}
                  className="min-h-10 shrink-0 rounded-control border border-canvas-muted/50 px-3 text-body-sm hover:bg-canvas"
                >
                  {o.useAll}
                </button>
              </div>
              <p id="points-note" className="text-caption text-canvas-muted">
                {Number(pointsText) > pointsLimit ? o.pointsCapped(pointsLimit) : o.pointsNote}
              </p>
            </div>
          </section>
          <fieldset className="min-w-0 p-4 md:px-6">
            <legend className="float-left w-full text-body-sm font-semibold">{t.payWith}</legend>
            <div className="clear-both grid grid-cols-3 gap-1.5 pt-2">
              {PAYS.map((value) => (
                <label
                  key={value}
                  className="grid min-h-11 cursor-pointer place-items-center rounded-control border border-canvas-muted/40 px-1 text-center text-caption has-checked:border-canvas-ink has-checked:bg-canvas-ink has-checked:text-canvas-raised has-focus-visible:outline-2 has-focus-visible:outline-canvas-ink"
                >
                  <input
                    type="radio"
                    name="shoe-pay"
                    value={value}
                    checked={pay === value}
                    onChange={() => setPay(value)}
                    className="sr-only"
                  />
                  {t.pays[value]}
                </label>
              ))}
            </div>
            {pay === "card" && (
              <div className="pt-3">
                <div className="flex items-center justify-between">
                  <p id="saved-cards" className="text-caption text-canvas-muted">
                    {t.cardsLabel}
                  </p>
                  <span className="flex items-center text-caption tabular-nums">
                    <button
                      type="button"
                      aria-label={t.previousCard}
                      disabled={cardIndex === 0}
                      onClick={() => pickCard(cardIndex - 1)}
                      className="grid size-8 place-items-center rounded-control hover:bg-canvas disabled:text-canvas-muted/40 disabled:hover:bg-transparent"
                    >
                      <BackIcon />
                    </button>
                    {cardIndex + 1} / {cards.length}
                    <button
                      type="button"
                      aria-label={t.nextCard}
                      disabled={cardIndex === cards.length - 1}
                      onClick={() => pickCard(cardIndex + 1)}
                      className="grid size-8 -scale-x-100 place-items-center rounded-control hover:bg-canvas disabled:text-canvas-muted/40 disabled:hover:bg-transparent"
                    >
                      <BackIcon />
                    </button>
                  </span>
                </div>
                <div
                  ref={strip}
                  role="radiogroup"
                  aria-labelledby="saved-cards"
                  onScroll={onStripScroll}
                  onKeyDown={(event) => {
                    const step =
                      event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                    if (!step) return;
                    event.preventDefault();
                    pickCard(cardIndex + step);
                    (strip.current?.children[cardIndex + step] as HTMLElement | undefined)?.focus();
                  }}
                  className="relative -mx-4 mt-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[calc(50%-6rem)] py-2 [scrollbar-width:none] md:-mx-6"
                >
                  {cards.map((item, index) => (
                    <button
                      key={item.last}
                      type="button"
                      role="radio"
                      aria-checked={index === cardIndex}
                      aria-label={`${item.name} ${t.cardEnding(item.last)}`}
                      tabIndex={index === cardIndex ? 0 : -1}
                      onClick={() => pickCard(index)}
                      className={`flex h-30 w-48 shrink-0 snap-center flex-col justify-between rounded-surface p-3 text-left text-canvas-raised transition-opacity ${CARD_FACES[index % CARD_FACES.length]} aria-[checked=false]:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas-ink`}
                    >
                      <span className="flex items-start justify-between gap-2 text-caption font-semibold">
                        {item.name}
                        <span className="rounded-full bg-canvas-raised/20 px-1.5 text-micro font-medium">
                          {t.cardKinds[item.kind]}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="block h-5 w-7 rounded-control bg-canvas-raised/35"
                      />
                      <span className="text-caption tracking-wider tabular-nums">
                        •••• {item.last}
                      </span>
                    </button>
                  ))}
                  <button
                    ref={addCardButton}
                    type="button"
                    onClick={() => setAdding(true)}
                    className="grid h-30 w-48 shrink-0 snap-center place-content-center justify-items-center gap-1 rounded-surface border-2 border-dashed border-canvas-muted/50 text-body-sm text-canvas-muted hover:border-canvas-ink hover:text-canvas-ink"
                  >
                    <span aria-hidden="true" className="text-title leading-none">
                      +
                    </span>
                    {t.addCard.tile}
                  </button>
                </div>
                <p className="text-center text-caption text-canvas-success">{card.benefit}</p>
                <label className="mt-3 flex items-center justify-between gap-3 text-body-sm">
                  {t.installmentLabel}
                  <select
                    value={installment}
                    disabled={card.kind === "check"}
                    onChange={(event) => setInstallment(Number(event.target.value))}
                    className="min-h-10 min-w-40 rounded-control border border-canvas-muted/50 bg-canvas-raised px-2 text-body-sm disabled:bg-canvas disabled:text-canvas-muted"
                  >
                    {t.installments.map((label, index) => (
                      <option key={label} value={index}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </fieldset>
        </div>
        <section
          aria-labelledby="pay-total"
          className="flex flex-col gap-2 border-t border-canvas-muted/15 bg-canvas/60 p-4 md:border-t-0 md:border-l md:px-5"
        >
          <h3 id="pay-total" className="text-body-sm font-semibold">
            {t.payTotal}
          </h3>
          <dl className="grid gap-1 text-body-sm">
            <div className="flex justify-between">
              <dt className="text-canvas-muted">{t.itemsPrice}</dt>
              <dd className="tabular-nums">{t.price(total)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <dt className="text-canvas-muted">{o.couponOff}</dt>
                <dd className="text-canvas-danger tabular-nums">{o.minus(discount)}</dd>
              </div>
            )}
            {points > 0 && (
              <div className="flex justify-between">
                <dt className="text-canvas-muted">{o.pointsOff}</dt>
                <dd className="text-canvas-danger tabular-nums">{o.minus(points)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-canvas-muted">{t.shippingFee}</dt>
              <dd>{t.free}</dd>
            </div>
            <div className="mt-1 flex justify-between border-t border-canvas-muted/20 pt-2 font-semibold">
              <dt>{t.payTotal}</dt>
              <dd className="tabular-nums">{t.price(payable)}</dd>
            </div>
          </dl>
          <p className="text-caption text-canvas-muted">
            {o.pointsBack(Math.floor((payable * POINTS_BACK) / 10) * 10)}
          </p>
          {pay === "card" && (
            <p className="text-caption text-canvas-muted">
              {t.payingWith(card.name, card.last, t.installments[installment]!)}
            </p>
          )}
          <div className="mt-auto grid gap-1 pt-2">
            <label className="flex items-start gap-2 text-caption">
              <input
                ref={agreeBox}
                type="checkbox"
                checked={agreed}
                aria-invalid={tried && !agreed ? true : undefined}
                aria-describedby={tried && !agreed ? "agree-error" : undefined}
                onChange={() => setAgreed(!agreed)}
                className="mt-0.5 size-4 shrink-0 accent-canvas-ink"
              />
              {o.agree}
            </label>
            {tried && !agreed && (
              <p id="agree-error" className="text-caption text-canvas-danger">
                {o.agreeError}
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={paying || lines.length === 0}
            onClick={submit}
            className="min-h-12 rounded-control bg-canvas-ink px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85 disabled:opacity-70"
          >
            {paying ? t.paying : t.pay(payable)}
          </button>
          <p role="status" className="sr-only">
            {paying ? t.paying : ""}
          </p>
        </section>
      </div>
    </div>
  );
}

/** The longest delivery note the courier's label takes. */
const NOTE_MAX = 50;

/** Formats typed digits the way the field shows them. */
const groupCardNumber = (value: string) =>
  value
    .replace(/\D/g, "")
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
const slashExpiry = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
};

/**
 * The add-card screen the order sheet opens, as Korean checkouts ask for a card: the number in
 * groups of four, the expiry, the date of birth and the first two digits of the PIN. The card
 * on top fills in as they are typed, or a scan with the camera reads the number and expiry off
 * the card. The required terms are agreed to below. Mistakes show after the first try and clear
 * as they are fixed. Nothing typed leaves this page; only the last four digits go back to the
 * order sheet.
 */
function AddCard({
  onCancel,
  onAdd,
}: {
  readonly onCancel: () => void;
  readonly onAdd: (card: SavedCard) => void;
}) {
  const t = useMessages().shoeGuide.addCard;
  const [values, setValues] = useState({ number: "", expiry: "", birth: "", pin: "" });
  const [tried, setTried] = useState(false);
  const [scanning, setScanning] = useState(false);
  // Whether a scan filled the number and expiry, to say what is left to type.
  const [scanned, setScanned] = useState(false);
  const [agreed, setAgreed] = useState<readonly boolean[]>(() => t.terms.items.map(() => false));
  // The terms whose full text is open on its own screen.
  const [reading, setReading] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const scanButton = useRef<HTMLButtonElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const allAgreed = agreed.every(Boolean);
  const missingTerm = t.terms.items.findIndex((item, index) => item.required && !agreed[index]);

  function finishScan(result: { readonly number: string; readonly expiry: string } | null) {
    setScanning(false);
    if (result) {
      setValues((current) => ({
        ...current,
        number: groupCardNumber(result.number),
        expiry: slashExpiry(result.expiry),
      }));
      setScanned(true);
    }
    // After a scan the first field still to type takes the focus; after giving up, the button.
    requestAnimationFrame(() =>
      (result
        ? form.current?.querySelector<HTMLInputElement>("#card-birth")
        : scanButton.current
      )?.focus(),
    );
  }

  const digits = values.number.replace(/\D/g, "");
  const [month, year] = values.expiry.split("/").map(Number);
  const errors = {
    number: digits.length === 16 ? null : t.errors.number,
    expiry:
      !/^\d{2}\/\d{2}$/.test(values.expiry) || !month || month > 12
        ? t.errors.expiry
        : 2000 + year! < THIS_MONTH.year ||
            (2000 + year! === THIS_MONTH.year && month < THIS_MONTH.month)
          ? t.errors.expired
          : null,
    birth: /^\d{6}$/.test(values.birth) ? null : t.errors.birth,
    pin: /^\d{2}$/.test(values.pin) ? null : t.errors.pin,
    terms: missingTerm === -1 ? null : t.terms.error,
  };
  const fields = [
    {
      key: "number",
      label: t.number,
      hint: "0000 0000 0000 0000",
      max: 19,
      format: groupCardNumber,
    },
    { key: "expiry", label: t.expiry, hint: "MM/YY", max: 5, format: slashExpiry },
    {
      key: "birth",
      label: t.birth,
      hint: t.birthHint,
      max: 6,
      format: (v: string) => v.replace(/\D/g, ""),
    },
    {
      key: "pin",
      label: t.pin,
      hint: "••",
      max: 2,
      format: (v: string) => v.replace(/\D/g, ""),
      secret: true,
    },
  ] as const;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setTried(true);
    const wrong = fields.find((field) => errors[field.key]);
    if (wrong) {
      form.current?.querySelector<HTMLInputElement>(`#card-${wrong.key}`)?.focus();
      return;
    }
    if (errors.terms) {
      form.current?.querySelector<HTMLInputElement>(`#term-${missingTerm}`)?.focus();
      return;
    }
    onAdd({ name: t.newName, kind: "credit", last: digits.slice(-4), benefit: t.justAdded });
  }

  return (
    <div className="relative flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
      {scanning && <CardScanner onDone={finishScan} />}
      {reading !== null && (
        <TermsScreen
          item={t.terms.items[reading]!}
          onClose={(agree) => {
            const index = reading;
            if (agree) setAgreed(agreed.map((on, other) => on || other === index));
            setReading(null);
            requestAnimationFrame(() =>
              form.current?.querySelector<HTMLButtonElement>(`#term-${index}-view`)?.focus(),
            );
          }}
        />
      )}
      <header
        inert={scanning || reading !== null}
        className="flex min-h-12 shrink-0 items-center gap-1 border-b border-canvas-muted/20 px-2"
      >
        <button
          type="button"
          aria-label={t.back}
          onClick={onCancel}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <BackIcon />
        </button>
        <h2 ref={heading} tabIndex={-1} className="text-body font-semibold outline-none">
          {t.title}
        </h2>
      </header>
      <form
        ref={form}
        noValidate
        onSubmit={submit}
        aria-label={t.title}
        inert={scanning || reading !== null}
        className="flex min-h-0 flex-1 flex-col"
      >
        <div className="mx-auto grid min-h-0 w-full max-w-md flex-1 content-start gap-4 overflow-y-auto p-4 md:max-w-2xl md:grid-cols-[14.5rem_1fr] md:gap-x-8 md:p-6">
          <div className="grid content-start justify-items-center gap-2">
            <div
              aria-hidden="true"
              className="flex h-36 w-58 shrink-0 flex-col justify-between rounded-surface bg-canvas-office p-4 text-canvas-raised"
            >
              <span className="block h-6 w-8 rounded-control bg-canvas-raised/35" />
              <span className="text-body tracking-widest tabular-nums">
                {/* Only the last four digits show, as card apps do. */}
                {(digits.slice(0, 12).replace(/\d/g, "•") + digits.slice(12))
                  .padEnd(16, "•")
                  .match(/.{4}/g)!
                  .join(" ")}
              </span>
              <span className="flex justify-between text-caption tabular-nums">
                <span>{t.newName}</span>
                <span>{values.expiry || "MM/YY"}</span>
              </span>
            </div>
            <button
              ref={scanButton}
              type="button"
              onClick={() => setScanning(true)}
              className="flex min-h-10 w-58 items-center justify-center gap-2 rounded-control border border-canvas-muted/50 text-body-sm font-medium hover:bg-canvas"
            >
              <CameraIcon />
              {t.scan}
            </button>
            <p role="status" className="w-58 text-center text-caption text-canvas-success">
              {scanned ? t.filled : ""}
            </p>
          </div>
          <div className="grid content-start gap-4">
            {fields.map((field) => {
              const error = tried ? errors[field.key] : null;
              return (
                <div key={field.key}>
                  <label htmlFor={`card-${field.key}`} className="text-body-sm font-medium">
                    {field.label}
                  </label>
                  <input
                    id={`card-${field.key}`}
                    type={"secret" in field ? "password" : "text"}
                    inputMode="numeric"
                    // A demo form: the browser is not asked to fill in a real card.
                    autoComplete="off"
                    placeholder={field.hint}
                    maxLength={field.max}
                    value={values[field.key]}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `card-${field.key}-error` : undefined}
                    onChange={(event) =>
                      setValues({ ...values, [field.key]: field.format(event.target.value) })
                    }
                    className="mt-1 h-11 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body tabular-nums placeholder:text-canvas-muted/70 aria-invalid:border-canvas-danger"
                  />
                  {error && (
                    <p
                      id={`card-${field.key}-error`}
                      className="mt-1 text-caption text-canvas-danger"
                    >
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
            <fieldset className="grid min-w-0 gap-1 rounded-control border border-canvas-muted/30 px-3 py-2">
              <legend className="sr-only">{t.terms.legend}</legend>
              <label className="flex min-h-10 items-center gap-2 text-body-sm font-semibold">
                <input
                  type="checkbox"
                  checked={allAgreed}
                  ref={(input) => {
                    if (input) input.indeterminate = !allAgreed && agreed.some(Boolean);
                  }}
                  onChange={() => setAgreed(agreed.map(() => !allAgreed))}
                  className="size-4 accent-canvas-ink"
                />
                {t.terms.all}
              </label>
              <ul className="grid gap-0.5 border-t border-canvas-muted/20 pt-1">
                {t.terms.items.map((item, index) => {
                  const invalid = tried && item.required && !agreed[index];
                  return (
                    <li key={item.label}>
                      <div className="flex items-center gap-2">
                        <label className="flex min-h-9 flex-1 items-center gap-2 text-body-sm">
                          <input
                            id={`term-${index}`}
                            type="checkbox"
                            checked={agreed[index]}
                            aria-invalid={invalid ? true : undefined}
                            aria-describedby={invalid ? "terms-error" : undefined}
                            onChange={() =>
                              setAgreed(agreed.map((on, other) => (other === index ? !on : on)))
                            }
                            className="size-4 accent-canvas-ink"
                          />
                          <span>
                            <span className={item.required ? "" : "text-canvas-muted"}>
                              {item.required ? t.terms.required : t.terms.optional}
                            </span>{" "}
                            {item.label}
                          </span>
                        </label>
                        <button
                          id={`term-${index}-view`}
                          type="button"
                          aria-haspopup="dialog"
                          aria-label={`${item.label} ${t.terms.show}`}
                          onClick={() => setReading(index)}
                          className="flex min-h-9 items-center gap-0.5 px-1 text-caption text-canvas-muted hover:text-canvas-ink"
                        >
                          {t.terms.show}
                          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5">
                            <path
                              d="m7.5 4 6 6-6 6"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                            />
                          </svg>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
              {tried && errors.terms && (
                <p id="terms-error" className="text-caption text-canvas-danger">
                  {errors.terms}
                </p>
              )}
            </fieldset>
          </div>
        </div>
        <div className="shrink-0 border-t border-canvas-muted/20 p-3">
          <button
            type="submit"
            className="mx-auto block min-h-12 w-full max-w-md rounded-control bg-canvas-ink text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85 md:max-w-2xl"
          >
            {t.submit}
          </button>
        </div>
      </form>
    </div>
  );
}

type TermsItem = ReturnType<typeof useMessages>["shoeGuide"]["addCard"]["terms"]["items"][number];

/**
 * One set of terms in full, on a screen over the add-card form as shopping apps show them: the
 * title, when it takes effect and each article, with "Agree and go back" at the bottom. Going
 * back, or Escape, leaves the box as it was.
 */
function TermsScreen({
  item,
  onClose,
}: {
  readonly item: TermsItem;
  readonly onClose: (agree: boolean) => void;
}) {
  const t = useMessages().shoeGuide.addCard.terms;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="terms-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose(false);
        keepTabInside(event);
      }}
      className="absolute inset-0 z-30 flex flex-col bg-canvas-raised"
    >
      <header className="flex min-h-12 shrink-0 items-center gap-1 border-b border-canvas-muted/20 px-2">
        <button
          type="button"
          aria-label={t.backToForm}
          onClick={() => onClose(false)}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <BackIcon />
        </button>
        <h2
          id="terms-title"
          ref={title}
          tabIndex={-1}
          className="text-body font-semibold outline-none"
        >
          {item.label}
        </h2>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <article className="mx-auto max-w-2xl p-4 md:p-6">
          <p className="text-caption text-canvas-muted">{t.effective}</p>
          {item.sections.map((section) => (
            <section key={section.heading} className="mt-5">
              <h3 className="text-body-sm font-semibold">{section.heading}</h3>
              <p className="mt-1.5 text-body-sm leading-relaxed text-canvas-ink/80">
                {section.body}
              </p>
            </section>
          ))}
        </article>
      </div>
      <div className="shrink-0 border-t border-canvas-muted/20 p-3">
        <button
          type="button"
          onClick={() => onClose(true)}
          className="mx-auto block min-h-12 w-full max-w-md rounded-control bg-canvas-ink text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85 md:max-w-2xl"
        >
          {t.agreeAndBack}
        </button>
      </div>
    </div>
  );
}

/** How long the demo scan looks for the card, and shows what it read before closing. */
export const SCAN_MS = 1600;
const SCAN_READ_MS = 700;

/**
 * The card scan the add-card screen opens, in place of a camera: a viewfinder with a frame to
 * line the card up in, which finds the card after a moment, says what it read, and hands the
 * number and expiry back. "Type it in" or Escape closes it without a result.
 */
function CardScanner({
  onDone,
}: {
  readonly onDone: (result: { readonly number: string; readonly expiry: string } | null) => void;
}) {
  const t = useMessages().shoeGuide.addCard;
  const [found, setFound] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  // The latest handler, so the timers below are not restarted when the parent renders.
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => title.current?.focus(), []);
  useEffect(() => {
    const timer = setTimeout(() => setFound(true), SCAN_MS);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!found) return;
    const timer = setTimeout(() => done.current(t.scanResult), SCAN_READ_MS);
    return () => clearTimeout(timer);
  }, [found, t.scanResult]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-title"
      onKeyDown={(event) => {
        if (event.key === "Escape") done.current(null);
        keepTabInside(event);
      }}
      className="absolute inset-0 z-30 flex flex-col items-center bg-canvas-ink px-6 py-4 text-canvas-raised"
    >
      <h2
        id="scan-title"
        ref={title}
        tabIndex={-1}
        className="text-body font-semibold outline-none"
      >
        {t.scanTitle}
      </h2>
      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        <div
          aria-hidden="true"
          className={`relative grid h-40 w-64 place-items-center rounded-surface border-2 transition-colors ${found ? "border-canvas-success" : "border-canvas-raised/80"}`}
        >
          <span className="absolute inset-3 rounded-control bg-canvas-raised/10" />
          {found ? (
            <span className="relative grid size-12 place-items-center rounded-full bg-canvas-success">
              <svg viewBox="0 0 20 20" className="size-6">
                <path d="m5 10.5 3.2 3L15 7" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </span>
          ) : (
            <span className="absolute inset-x-4 top-1/2 h-0.5 rounded-full bg-canvas-success motion-safe:animate-pulse" />
          )}
        </div>
        <p className="text-body-sm text-canvas-raised/80">{t.scanHint}</p>
        <p role="status" className="text-body-sm font-semibold">
          {found ? t.scanned : t.scanning}
        </p>
      </div>
      <button
        type="button"
        onClick={() => done.current(null)}
        className="min-h-11 w-full max-w-xs rounded-control border border-canvas-raised/40 text-body-sm font-medium hover:bg-canvas-raised/10"
      >
        {t.typeInstead}
      </button>
    </div>
  );
}

function CameraIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4.5">
      <path
        d="M3 6.5h3l1.5-2h5l1.5 2h3v9H3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10.5" r="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** The page after paying: the order number, when it arrives, and a way back to the shop. */
export function OrderDone({
  lines,
  receipt,
  cancelled = false,
  onDetail,
  onContinue,
}: {
  readonly lines: readonly OrderLine[];
  readonly receipt: Receipt | null;
  readonly cancelled?: boolean;
  readonly onDetail: () => void;
  readonly onContinue: () => void;
}) {
  const t = useMessages().shoeGuide;
  const o = t.order;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const arrivals = [...new Set(lines.map((line) => line.arrival))];
  return (
    <div className="flex w-full max-w-md flex-col items-center rounded-surface bg-canvas-raised px-6 py-10 text-center text-canvas-ink scheme-light">
      <span
        aria-hidden="true"
        className={`grid size-12 place-items-center rounded-full text-canvas-raised ${cancelled ? "bg-canvas-muted" : "bg-canvas-success"}`}
      >
        <svg viewBox="0 0 20 20" className="size-6">
          <path d="m5 10.5 3.2 3L15 7" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </span>
      <h2 ref={heading} tabIndex={-1} className="mt-4 text-title font-semibold outline-none">
        {cancelled ? t.orderCancelled : t.ordered}
      </h2>
      <p className="mt-1 text-body-sm text-canvas-muted">{t.orderNumber}</p>
      <ul className="mt-5 grid w-full gap-1 rounded-control bg-canvas p-3 text-left text-body-sm">
        {lines.map((line) => (
          <li key={line.size} className="flex justify-between gap-3">
            <span>{t.lineSummary(line.size, line.quantity)}</span>
            <span className={cancelled ? "text-canvas-muted" : "text-canvas-success"}>
              {cancelled ? t.cancelled : line.arrival}
            </span>
          </li>
        ))}
      </ul>
      {!cancelled && arrivals.length > 1 && (
        <p className="mt-2 text-caption text-canvas-muted">{t.splitShipping}</p>
      )}
      {receipt && (
        <dl className="mt-3 grid w-full gap-1 text-left text-body-sm">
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
          {receipt.request && (
            <div className="flex justify-between gap-3">
              <dt className="shrink-0 text-canvas-muted">{o.requestLabel}</dt>
              <dd className="min-w-0 text-right break-words">{receipt.request}</dd>
            </div>
          )}
        </dl>
      )}
      <div className="mt-6 grid w-full grid-cols-2 gap-2">
        <button
          id="order-detail-button"
          type="button"
          onClick={onDetail}
          className="min-h-12 rounded-control border border-canvas-muted/50 px-2 text-body-sm font-medium hover:bg-canvas"
        >
          {t.viewOrder}
        </button>
        <button
          type="button"
          onClick={onContinue}
          className="min-h-12 rounded-control bg-canvas-ink px-2 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85"
        >
          {t.keepShopping}
        </button>
      </div>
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

function ShoeIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-8 text-canvas-muted">
      <path
        d="M4 21c0-3 1-7 3-9l4 2c2 1 4 1 5 0l3 2c3 2 6 2 8 3 1 .5 1 2 0 2.5H5c-.6 0-1-.4-1-.5Z"
        fill="currentColor"
        opacity="0.35"
      />
      <path d="M4 24h24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
