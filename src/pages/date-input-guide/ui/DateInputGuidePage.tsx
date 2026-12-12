import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { DateInput } from "@/shared/ui/patterns/date-input/DateInput";
import {
  BookingConfirmation,
  buildIcs,
} from "@/shared/ui/patterns/booking-confirmation/BookingConfirmation";
import { NumberStepper } from "@/shared/ui/patterns/number-stepper/NumberStepper";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  CheckboxCondition,
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

import {
  PLANS,
  PRICE,
  TIMINGS,
  TODAY,
  canCancelFree,
  chipOptions,
  freeCancelUntil,
  planDiscount,
  type Plan,
  dayProblem,
  lowestPrice,
  nightPrice,
  nightsBetween,
  nightsOf,
  sameDay,
  stayProblem,
  wantedStay,
  type DateRange,
  type Rules,
  type Timing,
} from "@/pages/date-input-guide/model/dates";
import { MonthCalendar } from "@/pages/date-input-guide/ui/MonthCalendar";
import { RoomPicture } from "@/pages/date-input-guide/ui/RoomPicture";

type Method = "calendar" | "chips" | "typed";
const METHODS: readonly Method[] = ["calendar", "chips", "typed"];

// Catalog entries for what the demo uses: picking a stay, the shortcuts and typed dates, the
// guest count, saving the room, and the notices.
const relatedSlugs = [
  "date-range-picker",
  "calendar",
  "quick-date-chips",
  "date-input",
  "popover",
  "inline-validation",
  "number-stepper",
  "wishlist-bookmark",
  "toast",
];

const EMPTY: DateRange = { start: null, end: null };
const baseLikes = 1_284;
const RULES_OFF: Rules = { variedPrices: false, soldOut: false, minNights: false };

/** A date as the typed field shows it: 2026.12.12. */
const digits = (day: Date | null) =>
  day
    ? [day.getFullYear(), day.getMonth() + 1, day.getDate()]
        .map((part) => String(part).padStart(2, "0"))
        .join(".")
    : "";

export function DateInputGuidePage() {
  const messages = useMessages();
  const t = messages.dateGuide;
  const locale = useLocale();
  const tag = locale === "en" ? "en-US" : "ko-KR";
  const [timing, setTiming] = useState<Timing>("soon");
  const [rules, setRules] = useState<Rules>(RULES_OFF);
  const [method, setMethod] = useState<Method>("calendar");
  const [value, setValue] = useState<DateRange>(EMPTY);
  const [texts, setTexts] = useState<readonly [string, string]>(["", ""]);
  const [open, setOpen] = useState(false);
  const [guests, setGuests] = useState(2);
  const [liked, setLiked] = useState(false);
  const [plan, setPlan] = useState<Plan>("free");
  // The stay being paid for, then the booking made; each shows in place of the form.
  const [paying, setPaying] = useState<Stay | null>(null);
  const [booking, setBooking] = useState<(Stay & { readonly name: string }) | null>(null);
  const payment = useRef<HTMLDivElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const bookButton = useRef<HTMLButtonElement>(null);
  const [spoken, setSpoken] = useState("");
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  const dateArea = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const popover = useRef<HTMLDivElement>(null);

  const dayText = (day: Date) => withWeekday(tag, day, { month: "long", day: "numeric" });
  const compact = (day: Date) =>
    tag === "ko-KR"
      ? `${day.getMonth() + 1}.${day.getDate()} (${weekday(tag, day)})`
      : withWeekday(tag, day, { month: "short", day: "numeric" });
  // The field reads like stay apps: "12.12(토) – 12.13(일), 1박".
  const fieldDay = (day: Date) =>
    tag === "ko-KR"
      ? `${day.getMonth() + 1}.${day.getDate()}(${weekday(tag, day)})`
      : withWeekday(tag, day, { month: "short", day: "numeric" });
  const stayText = (start: Date, end: Date) =>
    `${dayText(start)} – ${dayText(end)} · ${t.nights(nightsBetween(start, end))}`;
  const priceOf = (start: Date, end: Date) =>
    nightsOf(start, end).reduce((sum, night) => sum + nightPrice(night, rules), 0);

  const wanted = wantedStay(timing, rules);
  const problem = value.start && value.end ? stayProblem(value.start, value.end, rules) : null;
  const nights = value.start && value.end && !problem ? nightsBetween(value.start, value.end) : 0;
  const roomCharge = nights ? priceOf(value.start!, value.end!) : 0;
  const extra = Math.max(0, guests - 2) * PRICE.extraGuest * nights;
  // A stay too close for a free cancellation only comes at the non-refundable rate.
  const freeOk = !value.start || canCancelFree(value.start);
  const rate: Plan = freeOk ? plan : "nonRefundable";
  const discount = planDiscount(rate, roomCharge + extra);
  const payable = roomCharge + extra - discount;
  const policyOf = (start: Date, chosen: Plan) =>
    chosen === "free" ? t.freeUntil(dayText(freeCancelUntil(start))) : t.noRefund;

  // The payment and confirmation take the focus on their heading, as the pages they stand for
  // would.
  useEffect(() => {
    const view = booking ? confirmation.current : paying ? payment.current : null;
    const heading = view?.querySelector("h3");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus();
  }, [booking, paying]);

  // A toast stays for a moment; a newer one restarts the wait.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  // The calendar closes on a press outside it and the field that opens it, and on Escape.
  useEffect(() => {
    if (!open) return;
    function close(event: PointerEvent) {
      const target = event.target as Node;
      if (!dateArea.current?.contains(target) && !popover.current?.contains(target)) {
        setOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      opener.current?.focus();
    }
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  // The calendar sits before its opener, so the focus moves into it: to the chosen day, else the
  // first day that can be pressed, else its close button.
  useEffect(() => {
    if (!open) return;
    const view = popover.current;
    const target =
      view?.querySelector<HTMLElement>("table button[aria-pressed=true]:enabled") ??
      view?.querySelector<HTMLElement>("table button:enabled") ??
      view?.querySelector<HTMLElement>("button");
    // The calendar is already in view beside its field; moving the focus does not scroll the page.
    target?.focus({ preventScroll: true });
  }, [open]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  function choose(next: DateRange) {
    setValue(next);
    setTexts([digits(next.start), digits(next.end)]);
  }

  /** A condition change keeps the chosen stay unless it can no longer be booked. */
  function changeRules(next: Partial<Rules>) {
    const nextRules = { ...rules, ...next };
    const broken = value.start
      ? value.end
        ? stayProblem(value.start, value.end, nextRules)
        : dayProblem(value.start, EMPTY, nextRules)
      : null;
    if (broken === "full" || broken === "minNights") {
      choose(EMPTY);
      showToast(t.cleared);
    }
    // Rules change prices and what can be booked, so a payment in progress goes back to the room.
    if (paying) backFromPayment();
    setRules(nextRules);
  }

  function closeCalendar() {
    setOpen(false);
    opener.current?.focus();
  }

  function pick(day: Date) {
    if (!value.start || value.end || day <= value.start) {
      choose({ start: day, end: null });
      setSpoken(t.pickedCheckIn(dayText(day)));
    } else {
      choose({ start: value.start, end: day });
      setSpoken(t.pickedStay(stayText(value.start, day)));
      closeCalendar();
    }
  }

  function book() {
    if (!value.start || !value.end) {
      showToast(value.start ? t.needCheckOut : t.needDates);
      if (method === "typed") {
        dateArea.current?.querySelectorAll("input")[value.start ? 1 : 0]?.focus();
      } else {
        setOpen(true);
      }
      return;
    }
    if (problem) {
      showToast(t.problems[problem]);
      return;
    }
    setOpen(false);
    setPaying({ start: value.start, end: value.end, guests, plan: rate, total: payable });
  }

  function backFromPayment() {
    setPaying(null);
    requestAnimationFrame(() => bookButton.current?.focus());
  }

  /** Back to the room after a booking, with nothing picked, for another stay. */
  function bookAgain() {
    setBooking(null);
    choose(EMPTY);
    requestAnimationFrame(() => bookButton.current?.focus());
  }

  /** Hands the stay to the guest's calendar as a file it can open. */
  function addToCalendar(start: Date, end: Date) {
    const ymd = (day: Date) => digits(day).replaceAll(".", "");
    const file = buildIcs({
      uid: `${ymd(start)}-room@hotel`,
      title: `${t.hotel} · ${t.room}`,
      location: t.hotel,
      start: ymd(start),
      end: ymd(end),
    });
    if (typeof URL.createObjectURL === "function") {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([file], { type: "text/calendar" }));
      link.download = "stay.ics";
      link.click();
      URL.revokeObjectURL(link.href);
    }
    showToast(t.calendarAdded);
  }

  function reset() {
    setTiming("soon");
    setRules(RULES_OFF);
    setMethod("calendar");
    choose(EMPTY);
    setOpen(false);
    setGuests(2);
    setLiked(false);
    setPlan("free");
    setPaying(null);
    setBooking(null);
    setSpoken("");
    setToast(null);
  }

  const calendar = open && (
    <div
      ref={popover}
      role="dialog"
      aria-label={t.calendarLabel}
      className="absolute inset-x-2 top-2 z-20 rounded-surface border border-canvas-muted/30 bg-canvas-raised p-2 shadow-overlay"
    >
      <div className="flex items-center justify-between gap-2 pl-1">
        <p className="text-caption text-canvas-muted">
          {value.start && !value.end ? t.chooseCheckOut : t.chooseCheckIn}
        </p>
        <button
          type="button"
          onClick={closeCalendar}
          className="min-h-8 rounded-control px-2 text-caption font-medium hover:bg-canvas"
        >
          {t.close}
        </button>
      </div>
      <MonthCalendar
        value={value}
        initialMonth={value.start ?? TODAY}
        problem={(day) => dayProblem(day, value, rules)}
        price={(day) => nightPrice(day, rules)}
        onPick={pick}
      />
    </div>
  );

  let dates: ReactNode;
  if (method === "calendar") {
    dates = (
      <>
        <p className="text-caption font-medium">{t.stayField}</p>
        <button
          ref={opener}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-label={`${t.stayField}, ${value.start && value.end ? stayText(value.start, value.end) : t.pick}`}
          onClick={() => setOpen(!open)}
          className="mt-1 flex min-h-11 w-full items-center justify-between gap-2 rounded-control border border-canvas-muted/50 px-3 text-left text-body-sm aria-expanded:border-canvas-ink"
        >
          <span className={value.start ? "" : "text-canvas-muted"}>
            {value.start && value.end
              ? `${fieldDay(value.start)} – ${fieldDay(value.end)}, ${t.nights(nightsBetween(value.start, value.end))}`
              : value.start
                ? `${fieldDay(value.start)} – ${t.pickCheckOut}`
                : t.pick}
          </span>
          <CalendarIcon />
        </button>
      </>
    );
  } else if (method === "chips") {
    const chips = chipOptions(rules);
    const onChip = chips.some(
      (chip) => sameDay(chip.start, value.start) && sameDay(chip.end, value.end),
    );
    dates = (
      <>
        <p className="text-caption font-medium">{t.stayField}</p>
        <div className="mt-1 grid grid-cols-2 gap-1.5">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              aria-pressed={sameDay(chip.start, value.start) && sameDay(chip.end, value.end)}
              onClick={() => {
                choose({ start: chip.start, end: chip.end });
                setSpoken(t.pickedStay(stayText(chip.start, chip.end)));
                setOpen(false);
              }}
              className="flex min-h-14 flex-col justify-center rounded-control border border-canvas-muted/40 px-2.5 text-left aria-pressed:border-canvas-ink aria-pressed:bg-canvas-ink aria-pressed:text-canvas-raised"
            >
              <span className="text-body-sm font-medium">{t.chip[chip.key]}</span>
              <span className="text-micro opacity-75">
                {compact(chip.start)} – {compact(chip.end)}
              </span>
              <span className="text-micro font-semibold tabular-nums">
                {t.nights(nightsBetween(chip.start, chip.end))} ·{" "}
                {t.won(priceOf(chip.start, chip.end))}
              </span>
            </button>
          ))}
          <button
            ref={opener}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={`flex min-h-14 flex-col justify-center rounded-control border px-2.5 text-left text-body-sm aria-expanded:border-canvas-ink ${value.start && !onChip ? "border-canvas-ink" : "border-dashed border-canvas-muted/60"}`}
          >
            <span className="font-medium">{t.other}</span>
            {value.start && !onChip && (
              <span className="text-micro opacity-75">
                {compact(value.start)} – {value.end ? compact(value.end) : ""}
              </span>
            )}
          </button>
        </div>
      </>
    );
  } else {
    dates = (
      <>
        <div className="grid grid-cols-2 gap-2">
          {[t.checkIn, t.checkOut].map((label, index) => (
            <DateInput
              key={label}
              label={label}
              value={texts[index as 0 | 1]}
              autoComplete="off"
              incompleteText={t.incomplete}
              invalidText={t.invalid}
              onChange={(text, day) => {
                setTexts(index === 0 ? [text, texts[1]] : [texts[0], text]);
                setValue(
                  index === 0 ? { start: day, end: value.end } : { start: value.start, end: day },
                );
              }}
            />
          ))}
        </div>
        <p className="mt-1 min-h-5 text-caption font-medium text-canvas-danger">
          {problem && t.problems[problem]}
        </p>
      </>
    );
  }

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            t.summary.wanted(stayText(wanted.start, wanted.end)),
            rules.variedPrices ? t.summary.variedPrices : t.summary.flatPrices,
            rules.soldOut ? t.summary.soldOut : t.summary.open,
            rules.minNights ? t.summary.minNights : t.summary.anyNights,
          ]}
        >
          <SegmentedCondition
            label={t.timing}
            options={TIMINGS.map((item) => ({ value: item, label: t.timings[item] }))}
            value={timing}
            onChange={setTiming}
          />
          <CheckboxCondition
            label={t.variedPrices}
            checked={rules.variedPrices}
            onChange={(checked) => changeRules({ variedPrices: checked })}
          />
          <CheckboxCondition
            label={t.soldOut}
            checked={rules.soldOut}
            onChange={(checked) => changeRules({ soldOut: checked })}
          />
          <CheckboxCondition
            label={t.minNights}
            checked={rules.minNights}
            onChange={(checked) => changeRules({ minNights: checked })}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="date-method"
          options={METHODS.map((item) => ({ value: item, label: t[item] }))}
          value={method}
          onChange={(next) => {
            setMethod(next);
            setOpen(false);
            setTexts([digits(value.start), digits(value.end)]);
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative grid w-full max-w-4xl rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:grid-cols-[2fr_3fr]">
            <div className="p-3 pb-0 md:p-5 md:pr-0">
              <RoomPicture label={t.roomPicture} />
              <ul className="mt-3 grid gap-1 text-caption text-canvas-muted max-md:hidden">
                {t.facts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
            <div className="relative p-4 md:p-6 lg:p-8">
              {booking ? (
                <div ref={confirmation} className="grid gap-3 [&_h3]:outline-none">
                  <BookingConfirmation
                    code={`HB-${digits(booking.start).replaceAll(".", "").slice(2)}-0384`}
                    details={[
                      { label: t.roomLabel, value: t.room },
                      { label: t.checkIn, value: `${dayText(booking.start)} 15:00` },
                      { label: t.checkOut, value: `${dayText(booking.end)} 11:00` },
                      { label: t.guests, value: t.adultCount(booking.guests) },
                      { label: t.rate, value: t.plans[booking.plan] },
                      { label: t.guestName, value: booking.name },
                      { label: t.paid, value: t.won(booking.total) },
                    ]}
                    policy={policyOf(booking.start, booking.plan)}
                    labels={t.confirmation}
                    onAddToCalendar={() => addToCalendar(booking.start, booking.end)}
                  />
                  <button
                    type="button"
                    onClick={bookAgain}
                    className="min-h-11 rounded-control text-body-sm font-medium hover:bg-canvas"
                  >
                    {t.bookAgain}
                  </button>
                </div>
              ) : paying ? (
                <div ref={payment} className="[&_h3]:outline-none">
                  <Payment
                    stay={`${stayText(paying.start, paying.end)} · ${t.adultCount(paying.guests)}`}
                    plan={`${t.plans[paying.plan]} · ${policyOf(paying.start, paying.plan)}`}
                    total={t.won(paying.total)}
                    onBack={backFromPayment}
                    onPay={(name) => {
                      setBooking({ ...paying, name });
                      setPaying(null);
                    }}
                  />
                </div>
              ) : (
                <>
                  {calendar}
                  <header className="border-b border-canvas-muted/25 pb-3 md:pb-4">
                    <p className="text-caption text-canvas-muted">{t.hotel}</p>
                    <h2 className="text-title font-medium">{t.room}</h2>
                    <p className="mt-0.5 text-body-sm text-canvas-muted">{t.roomFacts}</p>
                    <p className="mt-2 text-headword font-semibold">
                      {t.from(t.won(lowestPrice(rules)))}
                    </p>
                  </header>
                  <div ref={dateArea} className="relative mt-3">
                    {dates}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-caption font-medium">{t.guests}</p>
                    <div className="[&_button]:size-9 [&_input]:h-9 [&_label]:sr-only [&_label+div]:mt-0">
                      <NumberStepper
                        label={t.adults}
                        min={1}
                        max={3}
                        value={guests}
                        onChange={setGuests}
                        decreaseLabel={messages.guides.decrease}
                        increaseLabel={messages.guides.increase}
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-3">
                    <p id="rate-label" className="text-caption font-medium">
                      {t.rate}
                    </p>
                    <div
                      role="radiogroup"
                      aria-labelledby="rate-label"
                      className="flex rounded-control bg-canvas p-0.5"
                    >
                      {PLANS.map((item) => (
                        <label
                          key={item}
                          className="flex min-h-9 cursor-pointer items-center rounded-control px-2.5 text-caption has-checked:bg-canvas-raised has-checked:font-semibold has-checked:shadow-overlay has-disabled:cursor-not-allowed has-disabled:text-canvas-muted/60"
                        >
                          <input
                            type="radio"
                            name="hotel-rate"
                            value={item}
                            checked={rate === item}
                            disabled={item === "free" && !freeOk}
                            onChange={() => setPlan(item)}
                            className="sr-only"
                          />
                          {t.planOptions[item]}
                        </label>
                      ))}
                    </div>
                  </div>
                  <div
                    role="group"
                    aria-label={t.breakdown}
                    className="mt-3 h-14 border-t border-canvas-muted/25 pt-2 text-caption"
                  >
                    {nights ? (
                      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 tabular-nums">
                        <dt className="text-canvas-muted">{t.roomCharge(nights)}</dt>
                        <dd className="text-right">{t.won(roomCharge)}</dd>
                        {extra > 0 && (
                          <>
                            <dt className="text-canvas-muted">
                              {t.extraGuests(guests - 2, nights)}
                            </dt>
                            <dd className="text-right">{t.won(extra)}</dd>
                          </>
                        )}
                        {discount > 0 && (
                          <>
                            <dt className="text-canvas-muted">{t.discount}</dt>
                            <dd className="text-right text-canvas-danger">-{t.won(discount)}</dd>
                          </>
                        )}
                      </dl>
                    ) : (
                      <p className="text-canvas-muted">{t.pickDates}</p>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-caption text-canvas-muted">{t.total}</p>
                    <p className="text-headword font-semibold tabular-nums" aria-live="polite">
                      <span className="sr-only">{t.total} </span>
                      {t.won(payable)}
                    </p>
                  </div>
                  <p className="min-h-5 text-right text-caption text-canvas-muted">
                    {nights > 0 && `${policyOf(value.start!, rate)} · ${t.taxes}`}
                  </p>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      aria-pressed={liked}
                      aria-label={t.like}
                      onClick={() => setLiked(!liked)}
                      className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-control hover:bg-canvas"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                        <path
                          d="M10 16.5s-6.5-3.8-6.5-8.3A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 6.5 2.2c0 4.5-6.5 8.3-6.5 8.3Z"
                          fill={liked ? "currentColor" : "none"}
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span className="text-micro tabular-nums">
                        {t.likes(baseLikes + (liked ? 1 : 0))}
                      </span>
                    </button>
                    <button
                      ref={bookButton}
                      type="button"
                      onClick={book}
                      className="h-12 min-w-0 flex-1 rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                    >
                      {t.book}
                    </button>
                  </div>
                </>
              )}
              <p role="status" className="sr-only">
                {spoken}
              </p>
            </div>
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[rules.variedPrices || timing === "later" ? "calendar" : "chips"]}
        reason={t.reasons[rules.variedPrices ? "prices" : timing === "later" ? "later" : "soon"]}
        note={
          [rules.soldOut && t.soldOutNote, rules.minNights && t.minNightsNote]
            .filter(Boolean)
            .join(" ") || undefined
        }
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

interface Stay {
  readonly start: Date;
  readonly end: Date;
  readonly guests: number;
  readonly plan: Plan;
  readonly total: number;
}

type PayBy = "card" | "easy" | "bank";
const PAY_BY: readonly PayBy[] = ["card", "easy", "bank"];

/** Phone numbers as typed, grouped the way Korean numbers are written: 010-1234-5678. */
function phoneText(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, digits.length - 4)}-${digits.slice(-4)}`;
}

/** The step before the booking: who is staying, how they pay, and agreeing to the rules. */
function Payment({
  stay,
  plan,
  total,
  onBack,
  onPay,
}: {
  readonly stay: string;
  readonly plan: string;
  readonly total: string;
  readonly onBack: () => void;
  readonly onPay: (name: string) => void;
}) {
  const t = useMessages().dateGuide;
  const id = useId();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [payBy, setPayBy] = useState<PayBy>("card");
  const [agreed, setAgreed] = useState(false);
  const [tried, setTried] = useState(false);
  const nameMissing = name.trim() === "";
  const phoneWrong = !/^01\d-\d{3,4}-\d{4}$/.test(phone);
  const form = useRef<HTMLFormElement>(null);

  function pay() {
    setTried(true);
    const first = nameMissing ? "name" : phoneWrong ? "phone" : !agreed ? "agree" : null;
    if (first) {
      form.current?.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onPay(name.trim());
  }

  const field =
    "min-h-11 rounded-control border border-canvas-muted/40 px-3 text-body-sm text-canvas-ink aria-invalid:border-canvas-danger";
  const error = "text-caption text-canvas-danger empty:hidden";
  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        pay();
      }}
      className="grid gap-3"
    >
      <button
        type="button"
        onClick={onBack}
        className="min-h-10 justify-self-start text-body-sm font-medium"
      >
        <span aria-hidden="true">← </span>
        {t.backToDates}
      </button>
      <h3 className="text-title font-medium">{t.payTitle}</h3>
      <div className="grid gap-0.5 rounded-control bg-canvas px-3 py-2.5 text-caption">
        <p className="text-body-sm font-medium">{t.room}</p>
        <p className="text-canvas-muted">{stay}</p>
        <p className="text-canvas-muted">{plan}</p>
      </div>
      <div className="grid gap-2 md:grid-cols-2">
        <label className="grid gap-1 text-caption text-canvas-muted">
          {t.guestName}
          <input
            name="name"
            value={name}
            maxLength={20}
            autoComplete="name"
            placeholder={t.namePlaceholder}
            aria-invalid={tried && nameMissing ? true : undefined}
            aria-describedby={`${id}-name`}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
          <span id={`${id}-name`} className={error}>
            {tried && nameMissing ? t.nameMissing : ""}
          </span>
        </label>
        <label className="grid gap-1 text-caption text-canvas-muted">
          {t.phone}
          <input
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={phone}
            placeholder="010-1234-5678"
            aria-invalid={tried && phoneWrong ? true : undefined}
            aria-describedby={`${id}-phone`}
            onChange={(event) => setPhone(phoneText(event.target.value))}
            className={`${field} tabular-nums`}
          />
          <span id={`${id}-phone`} className={error}>
            {tried && phoneWrong ? t.phoneWrong : ""}
          </span>
        </label>
      </div>
      <fieldset>
        <legend className="mb-1 text-caption text-canvas-muted">{t.payBy}</legend>
        <div className="grid grid-cols-3 gap-1.5">
          {PAY_BY.map((item) => (
            <label
              key={item}
              className="grid min-h-11 cursor-pointer place-items-center rounded-control border border-canvas-muted/40 px-1 text-center text-caption has-checked:border-canvas-ink has-checked:font-semibold has-focus-visible:outline-2"
            >
              <input
                type="radio"
                name="pay-by"
                value={item}
                checked={payBy === item}
                onChange={() => setPayBy(item)}
                className="sr-only"
              />
              {t.payOptions[item]}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="flex items-start gap-2 text-caption">
        <input
          name="agree"
          type="checkbox"
          checked={agreed}
          aria-invalid={tried && !agreed ? true : undefined}
          aria-describedby={`${id}-agree`}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-0.5 size-4 shrink-0"
        />
        <span>
          {t.agree}
          <span id={`${id}-agree`} className={`block ${error}`}>
            {tried && !agreed ? t.agreeMissing : ""}
          </span>
        </span>
      </label>
      <button
        type="submit"
        className="h-12 rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised tabular-nums hover:bg-canvas-ink/85"
      >
        {t.pay(total)}
      </button>
    </form>
  );
}

function CalendarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
      <rect x="2.5" y="3.5" width="11" height="10" rx="1.5" fill="none" stroke="currentColor" />
      <path d="M2.5 6.5h11M5.5 2v3M10.5 2v3" stroke="currentColor" />
    </svg>
  );
}

const weekday = (tag: string, day: Date) =>
  new Intl.DateTimeFormat(tag, { weekday: "short" }).format(day);

/** A date with its weekday. Korean puts it in brackets after the date, as in "12월 12일 (토)". */
function withWeekday(tag: string, day: Date, options: Intl.DateTimeFormatOptions) {
  return tag === "ko-KR"
    ? `${new Intl.DateTimeFormat(tag, options).format(day)} (${weekday(tag, day)})`
    : new Intl.DateTimeFormat(tag, { ...options, weekday: "short" }).format(day);
}
