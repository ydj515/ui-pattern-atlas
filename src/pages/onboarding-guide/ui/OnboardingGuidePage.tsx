import { useEffect, useRef, useState, type ReactNode } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

type Method = "slides" | "tour" | "checklist" | "empty";
const METHODS: readonly Method[] = ["slides", "tour", "checklist", "empty"];

/**
 * Who opens the app: a first-timer who knows what it is for, one who installed it from an ad,
 * someone moving from another app, someone back after an update.
 */
type User = "new" | "ad" | "switcher" | "returning";
const USERS: readonly User[] = ["new", "ad", "switcher", "returning"];

type Task = "budget" | "record" | "reminder";
const TASKS: readonly Task[] = ["budget", "record", "reminder"];
type Stop = "add" | "budget" | "stats";
const STOPS: readonly Stop[] = ["add", "budget", "stats"];

const BUDGET = 600_000;
/** The most digits an amount takes: up to 99,999,999 won. */
const AMOUNT_DIGITS = 8;

type Category = "food" | "cafe" | "transit" | "living";
const CATEGORIES: readonly Category[] = ["food", "cafe", "transit", "living"];

interface Entry {
  readonly place: string;
  readonly amount: number;
  readonly category?: Category;
  /** The day of December it was spent; records without one are from today. */
  readonly day?: number;
}

/** Today in the demo's month, December; records can go back to the first. */
const TODAY_DAY = 10;
const DAYS = Array.from({ length: TODAY_DAY }, (_, index) => TODAY_DAY - index);
/** How long the undo bar stays after a record is deleted. */
const UNDO_MS = 5000;

/** What the bottom sheet is open for: a new spending record or the month's budget. */
type Sheet = "record" | "budget";

// Catalog entries for what the demo uses: the welcome slides and their dots, the tour and its
// pointers, the setup checklist and the empty list.
const relatedSlugs = [
  "onboarding-carousel",
  "page-indicator",
  "product-tour",
  "coach-mark",
  "setup-checklist",
  "empty-state",
];

export function OnboardingGuidePage() {
  const t = useMessages().startGuide;
  const dayLabel = useDayLabel();
  const [user, setUser] = useState<User>("new");
  const [method, setMethod] = useState<Method>("slides");
  const [records, setRecords] = useState<readonly Entry[]>([]);
  const [budget, setBudget] = useState<number | null>(null);
  const [reminder, setReminder] = useState(false);
  // Which stop of the tour is showing, if any; the tour opens with the app.
  const [stop, setStop] = useState<number | null>(null);
  // Which welcome slide is showing, if any; the slides open with the app.
  const [slide, setSlide] = useState<number | null>(0);
  const [dismissed, setDismissed] = useState(false);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  // The record being changed, if the sheet opened from one, and the one last deleted.
  const [editing, setEditing] = useState<number | null>(null);
  const [deleted, setDeleted] = useState<{ readonly entry: Entry; readonly index: number } | null>(
    null,
  );
  // Who opened the sheet, so focus goes back there when it closes.
  const opener = useRef<HTMLElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!deleted) return;
    const timer = setTimeout(() => {
      // Undo is about to go; if it has the focus, the focus moves on to adding a record.
      if (document.activeElement?.id === "budget-undo") addButton.current?.focus();
      setDeleted(null);
    }, UNDO_MS);
    return () => clearTimeout(timer);
  }, [deleted]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  function restart(nextUser = user, nextMethod = method) {
    const returning = nextUser === "returning";
    setRecords(returning ? t.existing : []);
    setBudget(returning ? BUDGET : null);
    setReminder(returning);
    setStop(nextMethod === "tour" ? 0 : null);
    setSlide(nextMethod === "slides" ? 0 : null);
    setDismissed(false);
    setSheet(null);
    setEditing(null);
    setDeleted(null);
  }

  function reset() {
    setUser("new");
    setMethod("slides");
    setToast(null);
    restart("new", "slides");
  }

  function openSheet(kind: Sheet, from: HTMLElement, index: number | null = null) {
    opener.current = from;
    setEditing(index);
    setSheet(kind);
  }

  function closeSheet() {
    setSheet(null);
    requestAnimationFrame(() => {
      const back = opener.current;
      (back?.isConnected && !(back as HTMLButtonElement).disabled
        ? back
        : addButton.current
      )?.focus();
    });
  }

  function saveRecord(entry: Entry) {
    setRecords((current) =>
      editing === null
        ? [entry, ...current]
        : current.map((record, at) => (at === editing ? entry : record)),
    );
    if (editing !== null) showToast(t.updated);
    closeSheet();
  }

  function deleteRecord() {
    if (editing === null) return;
    const entry = records[editing]!;
    setRecords((current) => current.filter((_, at) => at !== editing));
    setDeleted({ entry, index: editing });
    setSheet(null);
    requestAnimationFrame(() => document.getElementById("budget-undo")?.focus());
  }

  function undoDelete() {
    if (!deleted) return;
    const { entry, index } = deleted;
    setRecords((current) => [...current.slice(0, index), entry, ...current.slice(index)]);
    setDeleted(null);
    requestAnimationFrame(() =>
      document.querySelector<HTMLButtonElement>(`[data-record="${index}"]`)?.focus(),
    );
  }

  function saveBudget(amount: number) {
    setBudget(amount);
    closeSheet();
  }

  function importRecords() {
    setRecords((current) => [...t.imported, ...current]);
    showToast(t.importedToast(t.imported.length));
  }

  function turnOnReminder() {
    setReminder(true);
    showToast(t.reminderOn);
  }

  const done: Record<Task, boolean> = {
    budget: budget !== null,
    record: records.length > 0,
    reminder,
  };
  const finished = TASKS.filter((task) => done[task]).length;
  const spent = records.reduce((sum, record) => sum + record.amount, 0);
  const touring = stop === null ? null : STOPS[stop]!;
  // The welcome slides and the sheet cover the home screen; what they cover is out of reach.
  const covered = slide !== null || sheet !== null;

  /** Closes the welcome slides and gives the focus to the home screen they covered. */
  function closeSlides() {
    setSlide(null);
    requestAnimationFrame(() => addButton.current?.focus());
  }
  const lines = user === "returning" ? t.tourMoved : t.tourFresh;

  /**
   * Moves the tour on. The tip moves to the next stop, so the focus follows it to its Next
   * button; after the last stop, or on Skip, it goes to the add button on the home screen.
   */
  function moveTour(next: number | null) {
    setStop(next);
    requestAnimationFrame(() =>
      (next === null
        ? addButton.current
        : document.querySelector<HTMLButtonElement>("[data-tour-next]")
      )?.focus(),
    );
  }

  const choice: Method =
    user === "new"
      ? "checklist"
      : user === "ad"
        ? "slides"
        : user === "switcher"
          ? "empty"
          : "tour";
  const tip = (at: Stop, place: string) =>
    touring === at && (
      <TourTip
        text={lines[at]}
        step={stop!}
        place={place}
        onNext={() => moveTour(stop! + 1 < STOPS.length ? stop! + 1 : null)}
        onSkip={() => moveTour(null)}
      />
    );
  const lift = (at: Stop) =>
    touring === at ? "relative z-30 rounded-control bg-canvas-raised" : "";

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions legend={t.conditions} summary={[t.summary[user]]}>
          <SegmentedCondition
            label={t.user}
            options={USERS.map((value) => ({ value, label: t.users[value] }))}
            value={user}
            onChange={(value) => {
              setUser(value);
              restart(value);
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="start-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart(user, value);
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative flex w-full justify-center">
            <section
              aria-labelledby="budget-month"
              className="relative flex h-[44rem] w-full flex-col overflow-hidden rounded-surface bg-canvas-muted/10 text-canvas-ink ring-1 ring-canvas-muted/15 scheme-light md:h-[36rem] md:w-80"
            >
              <header
                inert={covered}
                className="flex min-h-12 items-baseline justify-between px-4 pt-3"
              >
                <h2 id="budget-month" className="text-title font-semibold">
                  {t.month}
                </h2>
                <span className="text-caption text-canvas-muted">{t.app}</span>
              </header>
              <div
                inert={covered}
                className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4"
              >
                <div className={`rounded-surface bg-canvas-raised p-4 ${lift("budget")}`}>
                  <p className="text-caption text-canvas-muted">{t.spent}</p>
                  <p className="mt-0.5 text-title font-semibold tabular-nums">{t.won(spent)}</p>
                  {budget !== null ? (
                    <>
                      <p className="mt-2 flex items-center justify-between gap-2 text-caption text-canvas-muted tabular-nums">
                        {spent > budget
                          ? t.over(t.won(budget), t.won(spent - budget))
                          : t.left(t.won(budget), t.won(budget - spent))}
                        <button
                          type="button"
                          onClick={(event) => openSheet("budget", event.currentTarget)}
                          className="min-h-8 shrink-0 rounded-control px-2 font-medium text-canvas-ink hover:bg-canvas"
                        >
                          {t.editBudget}
                        </button>
                      </p>
                      <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-canvas">
                        <span
                          className="block h-full rounded-full bg-canvas-budget"
                          style={{ width: `${Math.min(100, (spent / budget) * 100)}%` }}
                        />
                      </span>
                    </>
                  ) : method === "empty" ? (
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p className="text-caption text-canvas-muted">{t.budgetHint}</p>
                      <button
                        type="button"
                        onClick={(event) => openSheet("budget", event.currentTarget)}
                        className="min-h-9 shrink-0 rounded-control bg-canvas px-3 text-caption font-medium hover:bg-canvas-muted/20"
                      >
                        {t.tasks.budget}
                      </button>
                    </div>
                  ) : method === "checklist" ? (
                    <p className="mt-2 text-caption text-canvas-muted">{t.noBudget}</p>
                  ) : (
                    // Past the slides or the tour, the budget can still be set from here.
                    <p className="mt-2 flex items-center justify-between gap-2 text-caption text-canvas-muted">
                      {t.noBudget}
                      <button
                        type="button"
                        onClick={(event) => openSheet("budget", event.currentTarget)}
                        className="min-h-8 shrink-0 rounded-control px-2 font-medium text-canvas-ink hover:bg-canvas"
                      >
                        {t.tasks.budget}
                      </button>
                    </p>
                  )}
                  {tip("budget", "top-full left-0 mt-2")}
                </div>
                {method === "checklist" && !dismissed && (
                  <section
                    aria-labelledby="start-tasks"
                    className="rounded-surface bg-canvas-raised p-4"
                  >
                    <div className="flex items-baseline justify-between">
                      <h3 id="start-tasks" className="text-body-sm font-semibold tabular-nums">
                        {finished === TASKS.length ? t.ready : t.startCount(finished, TASKS.length)}
                      </h3>
                      {finished === TASKS.length && (
                        <button
                          type="button"
                          onClick={() => setDismissed(true)}
                          className="min-h-9 text-caption text-canvas-muted underline underline-offset-2"
                        >
                          {t.close}
                        </button>
                      )}
                    </div>
                    <span
                      aria-hidden="true"
                      className="mt-2 block h-1 overflow-hidden rounded-full bg-canvas"
                    >
                      <span
                        className="block h-full rounded-full bg-canvas-budget"
                        style={{ width: `${(finished / TASKS.length) * 100}%` }}
                      />
                    </span>
                    <ul className="mt-2 grid">
                      {TASKS.map((task) => (
                        <li key={task}>
                          <button
                            type="button"
                            disabled={done[task]}
                            onClick={(event) =>
                              task === "reminder"
                                ? turnOnReminder()
                                : openSheet(task, event.currentTarget)
                            }
                            className="flex min-h-10 w-full items-center gap-2 text-left text-body-sm disabled:text-canvas-muted"
                          >
                            <span
                              aria-hidden="true"
                              className={`grid size-5 shrink-0 place-items-center rounded-full border ${done[task] ? "border-canvas-success bg-canvas-success text-canvas-raised" : "border-canvas-muted/40"}`}
                            >
                              {done[task] && (
                                <svg viewBox="0 0 16 16" className="size-3">
                                  <path
                                    d="m3.5 8.5 3 3 6-7"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              )}
                            </span>
                            <span className={done[task] ? "line-through" : ""}>
                              {t.tasks[task]}
                            </span>
                            {done[task] && (
                              <>
                                {" "}
                                <span className="sr-only">{t.taskDone}</span>
                              </>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
                <section
                  aria-labelledby="budget-records"
                  className="rounded-surface bg-canvas-raised p-4"
                >
                  <h3 id="budget-records" className="text-body-sm font-semibold">
                    {t.records}
                  </h3>
                  {records.length > 0 ? (
                    <ul
                      aria-label={t.records}
                      className="mt-1 grid divide-y divide-canvas-muted/15"
                    >
                      {records.map((record, index) => (
                        <li key={index}>
                          <button
                            type="button"
                            data-record={index}
                            aria-label={t.editRecord(record.place, t.won(record.amount))}
                            onClick={(event) => openSheet("record", event.currentTarget, index)}
                            className="-mx-2 flex min-h-11 w-[calc(100%+1rem)] items-center gap-2 rounded-control px-2 py-1.5 text-left text-body-sm hover:bg-canvas"
                          >
                            <span className="min-w-0 flex-1">
                              <span className="block truncate">{record.place}</span>
                              {record.category && (
                                <span className="block text-caption text-canvas-muted">
                                  {t.categories[record.category]} · {dayLabel(record.day)}
                                </span>
                              )}
                            </span>
                            <span className="tabular-nums">-{t.won(record.amount)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : method === "empty" ? (
                    <div className="py-4 text-center">
                      <p className="text-body-sm font-medium">{t.emptyTitle}</p>
                      <p className="mt-1 text-caption text-canvas-muted">{t.emptyBody}</p>
                      <div className="mt-3 grid gap-2">
                        <button
                          type="button"
                          onClick={(event) => openSheet("record", event.currentTarget)}
                          className="min-h-10 rounded-control bg-canvas-budget px-3 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-budget/90"
                        >
                          {t.tasks.record}
                        </button>
                        {user === "switcher" && (
                          <button
                            type="button"
                            onClick={importRecords}
                            className="min-h-10 rounded-control bg-canvas px-3 text-body-sm font-medium hover:bg-canvas-muted/20"
                          >
                            {t.importRecords}
                          </button>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="py-4 text-center text-caption text-canvas-muted">{t.noRecords}</p>
                  )}
                </section>
              </div>
              <nav
                inert={covered}
                aria-label={t.tabsLabel}
                className="grid grid-cols-5 items-center border-t border-canvas-muted/15 bg-canvas-raised px-2 py-1.5 text-caption text-canvas-muted"
              >
                <Tab label={t.tabs.home} active />
                <Tab label={t.tabs.stats} className={lift("stats")}>
                  {tip("stats", "bottom-full -left-12 mb-3")}
                </Tab>
                <span className={`grid place-items-center ${lift("add")}`}>
                  <button
                    ref={addButton}
                    type="button"
                    aria-label={t.add}
                    onClick={(event) => openSheet("record", event.currentTarget)}
                    className="grid size-11 place-items-center rounded-full bg-canvas-budget text-canvas-raised hover:bg-canvas-budget/90"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                      <path
                        d="M12 5v14M5 12h14"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />
                    </svg>
                  </button>
                  {tip("add", "bottom-full left-1/2 mb-3 -translate-x-1/2")}
                </span>
                <Tab label={t.tabs.cards} />
                <Tab label={t.tabs.settings} />
              </nav>
              {slide !== null && (
                <WelcomeSlides
                  index={slide}
                  onNext={() =>
                    slide + 1 < t.slideItems.length ? setSlide(slide + 1) : closeSlides()
                  }
                  onSkip={closeSlides}
                />
              )}
              {touring && (
                <div aria-hidden="true" className="absolute inset-0 z-20 bg-canvas-ink/45" />
              )}
              {deleted && (
                <div
                  inert={covered}
                  className="absolute inset-x-3 bottom-16 z-30 flex items-center gap-2 rounded-control bg-canvas-ink py-1.5 pr-1.5 pl-4 text-body-sm text-canvas-raised shadow-overlay"
                >
                  <p role="status" className="min-w-0 flex-1 truncate">
                    {t.removed(deleted.entry.place)}
                  </p>
                  <button
                    id="budget-undo"
                    type="button"
                    onClick={undoDelete}
                    className="min-h-9 shrink-0 rounded-control px-2 font-semibold underline underline-offset-2 hover:bg-canvas-raised/10"
                  >
                    {t.undo}
                  </button>
                </div>
              )}
              {sheet && (
                <EntrySheet
                  key={`${sheet}-${editing}`}
                  kind={sheet}
                  entry={editing === null ? undefined : records[editing]}
                  onDelete={deleteRecord}
                  budget={budget}
                  sample={t.samples[records.length % t.samples.length]!.place}
                  onSaveRecord={saveRecord}
                  onSaveBudget={saveBudget}
                  onCancel={closeSheet}
                />
              )}
            </section>
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[choice]}
        reason={t.reasons[user]}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** "Today", "Yesterday" or the date, for when a record was spent. */
function useDayLabel() {
  const t = useMessages().startGuide;
  return (day = TODAY_DAY) =>
    day === TODAY_DAY ? t.today : day === TODAY_DAY - 1 ? t.yesterday : t.dateOf(day);
}

const digitsOf = (value: string) =>
  value.replace(/\D/g, "").replace(/^0+/, "").slice(0, AMOUNT_DIGITS);

/** A bottom sheet for writing down a spending or setting the month's budget. */
function EntrySheet({
  kind,
  entry,
  onDelete,
  budget,
  sample,
  onSaveRecord,
  onSaveBudget,
  onCancel,
}: {
  readonly kind: Sheet;
  readonly entry?: Entry;
  readonly onDelete: () => void;
  readonly budget: number | null;
  readonly sample: string;
  readonly onSaveRecord: (entry: Entry) => void;
  readonly onSaveBudget: (amount: number) => void;
  readonly onCancel: () => void;
}) {
  const t = useMessages().startGuide;
  const [amount, setAmount] = useState(
    kind === "budget" ? String(budget ?? BUDGET) : entry ? String(entry.amount) : "",
  );
  const [place, setPlace] = useState(entry?.place ?? "");
  const [category, setCategory] = useState<Category>(entry?.category ?? "food");
  const [day, setDay] = useState(entry?.day ?? TODAY_DAY);
  const value = Number(amount);
  const title = kind === "budget" ? t.budgetTitle : entry ? t.editTitle : t.recordTitle;
  const dayLabel = useDayLabel();

  function save() {
    if (value <= 0) return;
    if (kind === "budget") onSaveBudget(value);
    else
      onSaveRecord({
        place: place.trim() || t.categories[category],
        amount: value,
        category,
        day,
      });
  }

  return (
    <div
      className="absolute inset-0 z-50 flex flex-col justify-end bg-canvas-ink/30"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") onCancel();
          keepTabInside(event);
        }}
        className="grid gap-3 rounded-t-surface bg-canvas-raised p-4 shadow-overlay"
      >
        <h3 className="text-body font-semibold">{title}</h3>
        <label className="grid gap-1 text-caption text-canvas-muted">
          {kind === "budget" ? t.budgetAmount : t.amount}
          <span className="relative">
            <input
              autoFocus
              inputMode="numeric"
              autoComplete="off"
              value={amount === "" ? "" : value.toLocaleString("en-US")}
              placeholder="0"
              onChange={(event) => setAmount(digitsOf(event.target.value))}
              className="min-h-12 w-full rounded-control border border-canvas-muted/30 px-3 pr-10 text-title font-semibold text-canvas-ink tabular-nums"
            />
            <span
              aria-hidden="true"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-body-sm text-canvas-muted"
            >
              {t.currency}
            </span>
          </span>
        </label>
        {kind === "record" && (
          <>
            <label className="grid gap-1 text-caption text-canvas-muted">
              {t.place}
              <input
                value={place}
                maxLength={20}
                placeholder={t.placeHint(sample)}
                onChange={(event) => setPlace(event.target.value)}
                className="min-h-11 rounded-control border border-canvas-muted/30 px-3 text-body-sm text-canvas-ink"
              />
            </label>
            <label className="grid gap-1 text-caption text-canvas-muted">
              {t.date}
              <select
                value={day}
                onChange={(event) => setDay(Number(event.target.value))}
                className="min-h-11 rounded-control border border-canvas-muted/30 bg-canvas-raised px-2 text-body-sm text-canvas-ink"
              >
                {DAYS.map((option) => (
                  <option key={option} value={option}>
                    {t.dayOption(option, dayLabel(option))}
                  </option>
                ))}
              </select>
            </label>
            <fieldset className="grid gap-1">
              <legend className="mb-1 text-caption text-canvas-muted">{t.category}</legend>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((item) => (
                  <label
                    key={item}
                    className="flex min-h-9 cursor-pointer items-center rounded-full border border-canvas-muted/30 px-3 text-caption has-checked:border-canvas-budget has-checked:bg-canvas-budget/10 has-checked:font-semibold has-checked:text-canvas-budget has-focus-visible:outline-2"
                  >
                    <input
                      type="radio"
                      name="budget-category"
                      value={item}
                      checked={category === item}
                      onChange={() => setCategory(item)}
                      className="sr-only"
                    />
                    {t.categories[item]}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}
        <div className="grid grid-cols-[1fr_2fr] gap-2">
          {entry ? (
            <button
              type="button"
              onClick={onDelete}
              className="min-h-11 rounded-control bg-canvas px-3 text-body-sm font-medium text-canvas-danger hover:bg-canvas-danger/10"
            >
              {t.delete}
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-11 rounded-control bg-canvas px-3 text-body-sm font-medium hover:bg-canvas-muted/20"
            >
              {t.cancel}
            </button>
          )}
          <button
            type="submit"
            disabled={value <= 0}
            className="min-h-11 rounded-control bg-canvas-budget px-3 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-budget/90 disabled:bg-canvas-muted/20 disabled:text-canvas-muted"
          >
            {t.save}
          </button>
        </div>
      </form>
    </div>
  );
}

function Tab({
  label,
  active = false,
  className = "",
  children,
}: {
  readonly label: string;
  readonly active?: boolean;
  readonly className?: string;
  readonly children?: ReactNode;
}) {
  return (
    <span
      aria-current={active ? "page" : undefined}
      className={`grid min-h-11 place-items-center rounded-control ${active ? "font-semibold text-canvas-ink" : ""} ${className}`}
    >
      {label}
      {children}
    </span>
  );
}

/** One stop of the tour: what this part is, where it is in the tour, and the way on or out. */
function TourTip({
  text,
  step,
  place,
  onNext,
  onSkip,
}: {
  readonly text: string;
  readonly step: number;
  readonly place: string;
  readonly onNext: () => void;
  readonly onSkip: () => void;
}) {
  const t = useMessages().startGuide;
  const last = step === STOPS.length - 1;
  return (
    <div
      role="dialog"
      aria-label={t.tourLabel}
      className={`absolute z-40 w-64 rounded-control bg-canvas-raised p-3 text-left text-canvas-ink shadow-overlay ${place}`}
    >
      <p className="text-body-sm font-normal">{text}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-caption text-canvas-muted tabular-nums">
          {t.tourStep(step + 1, STOPS.length)}
        </span>
        <span className="flex gap-1">
          {!last && (
            <button
              type="button"
              onClick={onSkip}
              className="min-h-9 rounded-control px-2 text-caption text-canvas-muted hover:bg-canvas"
            >
              {t.skip}
            </button>
          )}
          <button
            type="button"
            data-tour-next
            onClick={onNext}
            className="min-h-9 rounded-control bg-canvas-budget px-3 text-caption font-semibold text-canvas-raised hover:bg-canvas-budget/90"
          >
            {last ? t.finish : t.next}
          </button>
        </span>
      </div>
    </div>
  );
}

/** The welcome slides before the home screen: what the app does, a page at a time. */
function WelcomeSlides({
  index,
  onNext,
  onSkip,
}: {
  readonly index: number;
  readonly onNext: () => void;
  readonly onSkip: () => void;
}) {
  const t = useMessages().startGuide;
  const total = t.slideItems.length;
  const last = index === total - 1;
  const item = t.slideItems[index]!;
  return (
    <div
      role="dialog"
      aria-label={t.slidesLabel}
      className="absolute inset-0 z-40 flex flex-col bg-canvas-raised px-6 pt-3 pb-6"
    >
      <div className="flex min-h-11 items-center justify-between">
        <span className="text-caption font-medium text-canvas-budget">{t.app}</span>
        {!last && (
          <button
            type="button"
            onClick={onSkip}
            className="min-h-9 rounded-control px-2 text-body-sm text-canvas-muted hover:bg-canvas"
          >
            {t.skip}
          </button>
        )}
      </div>
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <SlideArt index={index} />
        <h3 className="mt-8 text-title font-semibold">{item.title}</h3>
        <p className="mt-2 text-body-sm text-canvas-muted">{item.body}</p>
      </div>
      <p className="sr-only">{t.slideOf(index + 1, total)}</p>
      <span aria-hidden="true" className="flex justify-center gap-1.5">
        {t.slideItems.map((_, dot) => (
          <span
            key={dot}
            className={`h-1.5 rounded-full ${dot === index ? "w-5 bg-canvas-budget" : "w-1.5 bg-canvas-muted/30"}`}
          />
        ))}
      </span>
      <button
        type="button"
        onClick={onNext}
        className="mt-6 min-h-12 w-full rounded-control bg-canvas-budget px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-budget/90"
      >
        {last ? t.finish : t.next}
      </button>
    </div>
  );
}

/** A small drawing for each slide: a line of spending, what is left of the budget, the month. */
function SlideArt({ index }: { readonly index: number }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 160 120" className="h-32 w-44">
      <rect x="0" y="0" width="160" height="120" rx="20" className="fill-canvas" />
      {index === 0 && (
        <>
          <rect x="28" y="22" width="104" height="22" rx="6" className="fill-canvas-raised" />
          <rect x="28" y="50" width="104" height="22" rx="6" className="fill-canvas-budget" />
          <rect x="28" y="78" width="104" height="22" rx="6" className="fill-canvas-raised" />
          <path
            d="M38 33h40M38 61h46M38 89h34"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-canvas-muted/40"
          />
          <path
            d="M38 61h46"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-canvas-raised"
          />
          <path
            d="M108 33h14M104 61h18M112 89h10"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-canvas-muted/40"
          />
          <path
            d="M104 61h18"
            strokeWidth="4"
            strokeLinecap="round"
            className="stroke-canvas-raised"
          />
        </>
      )}
      {index === 1 && (
        <>
          <circle
            cx="80"
            cy="60"
            r="34"
            fill="none"
            strokeWidth="12"
            className="stroke-canvas-raised"
          />
          <circle
            cx="80"
            cy="60"
            r="34"
            fill="none"
            strokeWidth="12"
            strokeDasharray="150 214"
            strokeLinecap="round"
            transform="rotate(-90 80 60)"
            className="stroke-canvas-budget"
          />
        </>
      )}
      {index === 2 && (
        <>
          {[34, 58, 82, 106].map((x, bar) => (
            <rect
              key={x}
              x={x}
              y={[56, 40, 70, 30][bar]}
              width="18"
              height={[44, 60, 30, 70][bar]}
              rx="4"
              className={bar === 3 ? "fill-canvas-budget" : "fill-canvas-raised"}
            />
          ))}
        </>
      )}
    </svg>
  );
}
