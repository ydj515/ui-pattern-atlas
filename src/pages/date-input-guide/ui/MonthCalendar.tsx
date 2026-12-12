import { useState } from "react";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";

import {
  FIRST_MONTH,
  LAST_MONTH,
  sameDay,
  type DateRange,
  type Problem,
} from "@/pages/date-input-guide/model/dates";

/** Weeks of the month, Sunday first; days of other months are null so the grid keeps its shape. */
function weeksOf(month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);
  for (let day = 1; day <= days; day += 1) {
    cells.push(new Date(month.getFullYear(), month.getMonth(), day));
  }
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

/**
 * A month of a stay calendar. The first day pressed is the check-in and the second the
 * check-out; days that cannot be pressed say why. Like stay apps, `price` puts the night's
 * price, shortened, under each day that can be booked, the month's cheapest in green, and
 * "sold out" under full nights.
 */
export function MonthCalendar({
  value,
  initialMonth,
  problem,
  price,
  onPick,
}: {
  readonly value: DateRange;
  readonly initialMonth: Date;
  readonly problem: (day: Date) => Problem;
  readonly price?: (day: Date) => number;
  readonly onPick: (day: Date) => void;
}) {
  const t = useMessages().dateGuide;
  const locale = useLocale();
  const tag = locale === "en" ? "en-US" : "ko-KR";
  // A date typed outside the booking window opens the nearest month that can be booked.
  const [month, setMonth] = useState(() => {
    const first = new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1);
    return first < FIRST_MONTH ? FIRST_MONTH : first > LAST_MONTH ? LAST_MONTH : first;
  });
  const title = new Intl.DateTimeFormat(tag, { year: "numeric", month: "long" }).format(month);
  const dayName = new Intl.DateTimeFormat(tag, {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
  const inside = (day: Date) => value.start && value.end && day > value.start && day < value.end;
  const range = value.start && value.end && !sameDay(value.start, value.end);
  const move = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
  const arrow = "grid size-9 place-items-center rounded-control hover:bg-canvas disabled:invisible";
  const height = price ? "h-11" : "h-9";
  // The cheapest nights of the month stand out when prices differ.
  const prices = price
    ? weeksOf(month)
        .flat()
        .filter((day): day is Date => day !== null && problem(day) === null)
        .map(price)
    : [];
  const lowest =
    prices.length && Math.min(...prices) < Math.max(...prices) ? Math.min(...prices) : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label={t.previousMonth}
          disabled={month <= FIRST_MONTH}
          onClick={() => move(-1)}
          className={arrow}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
            <path d="m10 3.5-4.5 4.5 4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
        <p aria-live="polite" className="text-body-sm font-semibold">
          {title}
        </p>
        <button
          type="button"
          aria-label={t.nextMonth}
          // The month after the last can still hold the check-out after the last night.
          disabled={month > LAST_MONTH || (month >= LAST_MONTH && !(value.start && !value.end))}
          onClick={() => move(1)}
          className={arrow}
        >
          <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
            <path d="m6 3.5 4.5 4.5-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        </button>
      </div>
      <table className="mt-1 w-full table-fixed border-collapse text-center">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            {t.weekdays.map((weekday) => (
              <th
                key={weekday}
                scope="col"
                className="h-7 text-micro font-normal text-canvas-muted"
              >
                {weekday}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeksOf(month).map((week, index) => (
            <tr key={index}>
              {week.map((day, column) => {
                if (!day) return <td key={column} className={height} />;
                const reason = problem(day);
                const edge = sameDay(day, value.start) || sameDay(day, value.end);
                const night = price && !reason ? price(day) : 0;
                // The stay is one band from check-in to check-out, under the two end days.
                const band = inside(day)
                  ? "inset-x-0"
                  : range && sameDay(day, value.start)
                    ? "right-0 left-1/2"
                    : range && sameDay(day, value.end)
                      ? "right-1/2 left-0"
                      : null;
                return (
                  <td key={column} className={`relative ${height} p-0`}>
                    {band && (
                      <span aria-hidden="true" className={`absolute inset-y-0 bg-canvas ${band}`} />
                    )}
                    <button
                      type="button"
                      aria-pressed={edge}
                      aria-label={[
                        dayName.format(day),
                        reason ? t.blockedDay[reason] : night && t.won(night),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                      disabled={reason !== null}
                      onClick={() => onPick(day)}
                      className={`relative mx-auto flex ${height} w-full max-w-11 flex-col items-center justify-center rounded-control text-body-sm tabular-nums hover:bg-canvas disabled:text-canvas-muted/60 disabled:hover:bg-transparent aria-pressed:bg-canvas-ink aria-pressed:font-semibold aria-pressed:text-canvas-raised`}
                    >
                      <span className={reason && reason !== "full" ? "line-through" : ""}>
                        {day.getDate()}
                      </span>
                      {night > 0 && (
                        <span
                          aria-hidden="true"
                          className={`text-micro leading-none tracking-tighter whitespace-nowrap ${
                            edge
                              ? ""
                              : night === lowest
                                ? "text-canvas-success"
                                : "text-canvas-muted"
                          }`}
                        >
                          {t.short(night)}
                        </span>
                      )}
                      {price && reason === "full" && (
                        <span
                          aria-hidden="true"
                          className="text-micro leading-none tracking-tighter whitespace-nowrap text-canvas-danger"
                        >
                          {t.blockedDay.full}
                        </span>
                      )}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {price && <p className="mt-1 pr-1 text-right text-micro text-canvas-muted">{t.priceUnit}</p>}
    </div>
  );
}
