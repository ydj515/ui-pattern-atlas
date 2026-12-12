/** The demo's "today", a Thursday, fixed so the chips and the wanted stay never change. */
export const TODAY = new Date(2026, 11, 10);

/** The first and last months the hotel takes bookings for. */
export const FIRST_MONTH = new Date(2026, 11, 1);
export const LAST_MONTH = new Date(2027, 10, 1);

export type Timing = "soon" | "later";
export const TIMINGS: readonly Timing[] = ["soon", "later"];

export interface DateRange {
  readonly start: Date | null;
  readonly end: Date | null;
}

export interface Rules {
  /** Weekend and holiday-eve nights cost far more than weeknights, not just a little. */
  readonly variedPrices: boolean;
  /** Some nights are fully booked. */
  readonly soldOut: boolean;
  /** A stay that starts on a Friday or Saturday is at least two nights. */
  readonly minNights: boolean;
}

/**
 * Why a day or a stay cannot be booked, or null when it can. "through" is a check-out day past
 * a sold-out night.
 */
export type Problem = "past" | "order" | "far" | "full" | "through" | "minNights" | null;

export const date = (year: number, month: number, day: number) => new Date(year, month - 1, day);

export const sameDay = (a: Date | null, b: Date | null) =>
  a !== null &&
  b !== null &&
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const addDays = (from: Date, days: number) =>
  new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);

export const nightsBetween = (start: Date, end: Date) =>
  Math.round((end.getTime() - start.getTime()) / 86_400_000);

/** Nights that are fully booked when the "sold out" condition is on. */
export const FULL_NIGHTS = [date(2026, 12, 19), date(2027, 3, 6), date(2027, 3, 20)];

const weekendNight = (night: Date) => night.getDay() === 5 || night.getDay() === 6;

/** Nights before a holiday: Christmas, New Year's Day and the 1 March holiday. */
export const PEAK_NIGHTS = [date(2026, 12, 24), date(2026, 12, 31), date(2027, 2, 28)];

/**
 * A night's base price by kind, with the differences small or large. Every date then moves a
 * little with demand, as on stay apps, so no two weeks read the same.
 */
export const PRICE = {
  small: { weeknight: 139_000, weekend: 159_000, peak: 179_000 },
  large: { weeknight: 119_000, weekend: 189_000, peak: 259_000 },
  extraGuest: 20_000,
};
// Eleven steps, so the pattern does not line up with the week.
const WOBBLE = [0, 6_000, -4_000, 3_000, 10_000, -6_000, 2_000, -2_000, 8_000, -3_000, 4_000];

export function nightPrice(night: Date, rules: Rules) {
  const base = PRICE[rules.variedPrices ? "large" : "small"];
  const kind = PEAK_NIGHTS.some((peak) => sameDay(peak, night))
    ? "peak"
    : weekendNight(night)
      ? "weekend"
      : "weeknight";
  return base[kind] + WOBBLE[(night.getDate() * 7 + night.getMonth() * 5) % WOBBLE.length]!;
}

/** The cheapest night that can still be booked, for "from" on the room. */
export function lowestPrice(rules: Rules) {
  let lowest = Infinity;
  for (let night = TODAY; night < addDays(LAST_MONTH, 30); night = addDays(night, 1)) {
    if (!isFull(night, rules)) lowest = Math.min(lowest, nightPrice(night, rules));
  }
  return lowest;
}

const isFull = (night: Date, rules: Rules) =>
  rules.soldOut && FULL_NIGHTS.some((full) => sameDay(full, night));

/** Each night of a stay, from check-in to the night before check-out. */
export function nightsOf(start: Date, end: Date) {
  return Array.from({ length: Math.max(0, nightsBetween(start, end)) }, (_, index) =>
    addDays(start, index),
  );
}

/** The last night that can be booked, the end of the last month shown; check-out may be the day after. */
export const LAST_NIGHT = new Date(LAST_MONTH.getFullYear(), LAST_MONTH.getMonth() + 1, 0);

/** Why this stay cannot be booked, or null. */
export function stayProblem(start: Date, end: Date, rules: Rules): Problem {
  if (start < TODAY) return "past";
  if (end <= start) return "order";
  // Checked before counting the nights, so a typed stay years ahead is not walked night by night.
  if (start > LAST_NIGHT || end > addDays(LAST_NIGHT, 1)) return "far";
  if (nightsOf(start, end).some((night) => isFull(night, rules))) return "full";
  if (rules.minNights && weekendNight(start) && nightsBetween(start, end) < 2) return "minNights";
  return null;
}

/**
 * Why a calendar day cannot be pressed. While a check-in is chosen and the check-out is not,
 * later days are judged as check-outs: a full night on the way or too short a weekend stay
 * blocks them. Every other day is judged as a check-in.
 */
export function dayProblem(day: Date, value: DateRange, rules: Rules): Problem {
  if (day < TODAY) return "past";
  if (value.start && !value.end && day > value.start) {
    const why = stayProblem(value.start, day, rules);
    return why === "full" ? "through" : why;
  }
  if (day > LAST_NIGHT) return "far";
  return isFull(day, rules) ? "full" : null;
}

/** The stay the guide asks for: a Saturday night, or Friday and Saturday under the minimum. */
export function wantedStay(timing: Timing, rules: Rules) {
  const saturday = timing === "soon" ? date(2026, 12, 12) : date(2027, 3, 13);
  return { start: addDays(saturday, rules.minNights ? -1 : 0), end: addDays(saturday, 1) };
}

/** Rates: one that can be cancelled for free until the day before, one 10% cheaper that cannot. */
export type Plan = "free" | "nonRefundable";
export const PLANS: readonly Plan[] = ["free", "nonRefundable"];
export const NON_REFUNDABLE_OFF = 0.1;

/** The last day a stay can be cancelled for free: the day before check-in. */
export const freeCancelUntil = (start: Date) => addDays(start, -1);

/** Whether a stay starting then can still be booked at the free-cancellation rate. */
export const canCancelFree = (start: Date) => freeCancelUntil(start) >= TODAY;

/** What the non-refundable rate takes off, rounded down to 100 won. */
export const planDiscount = (plan: Plan, charge: number) =>
  plan === "nonRefundable" ? Math.floor((charge * NON_REFUNDABLE_OFF) / 100) * 100 : 0;

export type ChipKey = "tonight" | "weekend" | "nextWeekend";

/** The one-tap stays near today; a weekend chip grows to two nights under the minimum. */
export function chipOptions(rules: Rules) {
  const friday = addDays(TODAY, 5 - TODAY.getDay());
  const weekend = (from: Date) => ({
    start: rules.minNights ? from : addDays(from, 1),
    end: addDays(from, 2),
  });
  const choices: { key: ChipKey; start: Date; end: Date }[] = [
    { key: "tonight", start: TODAY, end: addDays(TODAY, 1) },
    { key: "weekend", ...weekend(friday) },
    { key: "nextWeekend", ...weekend(addDays(friday, 7)) },
  ];
  return choices.filter((choice) => !stayProblem(choice.start, choice.end, rules));
}
