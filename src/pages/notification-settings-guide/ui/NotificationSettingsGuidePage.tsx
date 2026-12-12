import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import { Switch } from "@/shared/ui/patterns/switch/Switch";
import {
  CheckboxCondition,
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

type Method = (typeof GUIDE_RULES.notifyGuide.methods)[number];
const METHODS = GUIDE_RULES.notifyGuide.methods;

type Option = "loan" | "arrival" | "news" | "events";
const OPTIONS: readonly Option[] = ["loan", "arrival", "news", "events"];

interface Settings {
  readonly loan: boolean;
  readonly arrival: boolean;
  readonly news: boolean;
  readonly events: boolean;
  readonly email: string;
  /** How many days before a loan is due its reminder comes. */
  readonly lead: number;
  /** Quiet hours: notifications arrive without sound between these hours. */
  readonly quiet: boolean;
  readonly quietFrom: number;
  readonly quietTo: number;
}

const LEADS = [1, 3, 7];
const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const hour = (value: number) => `${String(value).padStart(2, "0")}:00`;

const START: Settings = {
  loan: true,
  arrival: true,
  news: false,
  events: false,
  email: "minji@seoul.kr",
  lead: 3,
  quiet: false,
  quietFrom: 22,
  quietTo: 8,
};
const KEYS = Object.keys(START) as (keyof Settings)[];

/** How long a save takes on the unreliable network. */
export const SLOW_SAVE_MS = 900;

// Catalog entries for what the demo uses: the settings list, switches, saving states, the
// question on leaving and the notices.
const relatedSlugs = GUIDE_RULES.notifyGuide.related;

// Book covers, drawn as coloured blocks with the title's first letter.
const COVERS = [
  "bg-canvas-success/15 text-canvas-success",
  "bg-canvas-warning/15 text-canvas-warning",
  "bg-canvas-bank/15 text-canvas-bank",
];

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

export function NotificationSettingsGuidePage() {
  const t = useMessages().notifyGuide;
  const [slow, setSlow] = useState(false);
  const [field, setField] = useState(false);
  const [method, setMethod] = useState<Method>("instant");
  const [screen, setScreen] = useState<"settings" | "shelf">("settings");
  const [saved, setSaved] = useState<Settings>(START);
  const [draft, setDraft] = useState<Settings>(START);
  // Switches whose instant save is still on its way.
  const [pending, setPending] = useState<readonly Option[]>([]);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [emailInvalid, setEmailInvalid] = useState(false);
  const [asking, setAsking] = useState(false);
  // Whether the phone lets the app notify at all, and whether its settings page is open.
  const [allowed, setAllowed] = useState(true);
  const [phoneSettings, setPhoneSettings] = useState(false);
  const phoneButton = useRef<HTMLButtonElement>(null);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  // On the unreliable network the first save of each visit fails.
  const failNext = useRef(false);
  // The newest change to each setting, and what the server last saved, for failed saves.
  const latest = useRef<Partial<Record<string, number>>>({});
  const savedNow = useRef(saved);
  useEffect(() => {
    savedNow.current = saved;
  }, [saved]);
  const screenNow = useRef(screen);
  useEffect(() => {
    screenNow.current = screen;
  }, [screen]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const backButton = useRef<HTMLButtonElement>(null);
  const emailField = useRef<HTMLInputElement>(null);
  const retryButton = useRef<HTMLButtonElement>(null);
  // Counts the saves of every change; a save left behind by “Don't save” no longer counts.
  const saveRun = useRef(0);
  // What is on its way to being saved, so coming back shows it rather than the older copy.
  const savingAll = useRef<Settings | null>(null);
  // A save that failed after the settings were left, kept with its Retry for coming back.
  const failedAll = useRef<Settings | null>(null);
  const savingEmail = useRef<string | null>(null);

  const dirty = KEYS.some((key) => draft[key] !== saved[key]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  /** Sends a save to the pretend server, which answers at once or late, and maybe fails. */
  function send(done: (ok: boolean) => void) {
    const ok = !failNext.current;
    failNext.current = false;
    if (!slow) {
      done(true);
      return;
    }
    timers.current.push(setTimeout(() => done(ok), SLOW_SAVE_MS));
  }

  function toggleInstant(key: Option, value: boolean) {
    setDraft((current) => ({ ...current, [key]: value }));
    setPending((current) => [...current, key]);
    send((ok) => {
      setPending((current) => current.filter((item) => item !== key));
      if (ok) {
        setSaved((current) => ({ ...current, [key]: value }));
      } else {
        setDraft((current) => ({ ...current, [key]: !value }));
        showToast(t.switchFailed(t.options[key].label));
      }
    });
  }

  /** Saves one setting the moment it changes, and puts it back if the save fails. */
  function changeInstant<K extends "lead" | "quiet" | "quietFrom" | "quietTo">(
    key: K,
    value: Settings[K],
  ) {
    const request = (latest.current[key] ?? 0) + 1;
    latest.current[key] = request;
    setDraft((current) => ({ ...current, [key]: value }));
    send((ok) => {
      if (ok) {
        setSaved((current) => ({ ...current, [key]: value }));
      } else {
        showToast(t.failed);
        // A newer change to the same setting wins; only the newest failure puts the saved value back.
        if (latest.current[key] === request) {
          setDraft((current) => ({ ...current, [key]: savedNow.current[key] }));
        }
      }
    });
  }

  /** Changes a setting the way the method saves: at once, or in the draft until Save. */
  function change<K extends "lead" | "quiet" | "quietFrom" | "quietTo">(
    key: K,
    value: Settings[K],
  ) {
    if (instant) changeInstant(key, value);
    else setDraft((current) => ({ ...current, [key]: value }));
  }

  function saveEmailInstant() {
    if (!isEmail(draft.email)) {
      setEmailInvalid(true);
      return;
    }
    if (draft.email === saved.email) return;
    const email = draft.email;
    savingEmail.current = email;
    send((ok) => {
      if (savingEmail.current === email) savingEmail.current = null;
      if (ok) setSaved((current) => ({ ...current, email }));
      else showToast(t.failed);
    });
  }

  /** Keeps the focus where it is, unless that control went away or off; then `fallback` takes it. */
  function keepFocus(fallback: { readonly current: HTMLElement | null }) {
    requestAnimationFrame(() => {
      const active = document.activeElement;
      if (!active || active === document.body || active.matches(":disabled")) {
        fallback.current?.focus();
      }
    });
  }

  /** Saves every change at once; `then` runs only when it worked. */
  function saveAll(then?: () => void) {
    if (field && !isEmail(draft.email)) {
      setEmailInvalid(true);
      setAsking(false);
      // The address to fix takes the focus, also from the closed question.
      focusLater(emailField);
      return;
    }
    const next = draft;
    const run = ++saveRun.current;
    failedAll.current = null;
    savingAll.current = next;
    setSaving(true);
    setFailed(false);
    send((ok) => {
      if (run !== saveRun.current) return;
      savingAll.current = null;
      setSaving(false);
      if (!ok) {
        failedAll.current = next;
        setFailed(true);
        // Away from the settings the failure shows as a notice; coming back keeps the changes.
        if (screenNow.current === "settings") keepFocus(retryButton);
        else showToast(t.failed);
        return;
      }
      failedAll.current = null;
      setSaved(next);
      showToast(t.saved);
      if (then) then();
      else keepFocus(backButton);
    });
  }

  function leave() {
    if (method === "confirm" && dirty) {
      setAsking(true);
      return;
    }
    goToShelf();
  }

  /** Goes back to the shelf; a save already asked for goes on unless the changes are discarded. */
  function goToShelf(discard = false) {
    if (discard) {
      // “Don't save” drops a save still on its way, so changes left unsaved stay unsaved.
      saveRun.current += 1;
      savingAll.current = null;
      failedAll.current = null;
      setSaving(false);
    }
    setAsking(false);
    setScreen("shelf");
  }

  /** Puts the focus back once the screen behind an overlay can take it again. */
  function focusLater(control: { readonly current: HTMLElement | null }) {
    requestAnimationFrame(() => control.current?.focus());
  }

  function openSettings() {
    // Changes saved one by one may still be on their way; they stay as they were left.
    // Changes still being saved come back as they were sent, not as the older saved copy.
    setDraft(
      instant
        ? { ...draft, email: savingEmail.current ?? saved.email }
        : (savingAll.current ?? failedAll.current ?? saved),
    );
    const retrying = !instant && failedAll.current !== null;
    setFailed(retrying);
    setEmailInvalid(false);
    // A visit fails its first save on a bad network, unless it came back to retry one that did.
    failNext.current = slow && !retrying;
    setScreen("settings");
  }

  /** Conditions and methods start the visit over from what is saved. */
  function restart(nextSlow = slow) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    savingAll.current = null;
    failedAll.current = null;
    savingEmail.current = null;
    setPending([]);
    setSaving(false);
    setFailed(false);
    setAsking(false);
    setEmailInvalid(false);
    setDraft(saved);
    setScreen("settings");
    failNext.current = nextSlow;
  }

  function reset() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    savingAll.current = null;
    failedAll.current = null;
    savingEmail.current = null;
    setSlow(false);
    setField(false);
    setMethod("instant");
    setSaved(START);
    setDraft(START);
    setPending([]);
    setSaving(false);
    setFailed(false);
    setAsking(false);
    setEmailInvalid(false);
    setToast(null);
    setScreen("settings");
    setAllowed(true);
    setPhoneSettings(false);
    failNext.current = false;
  }
  const instant = method === "instant";
  const enabled = OPTIONS.filter((key) => saved[key]);
  const select =
    "min-h-10 rounded-control border border-canvas-muted/50 bg-canvas-raised px-2 text-body-sm";

  const facts = { slow, field };
  const recommendation = recommend(GUIDE_RULES.notifyGuide, facts);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            slow ? t.summary.slow : t.summary.fast,
            field ? t.summary.field : t.summary.switches,
          ]}
        >
          <CheckboxCondition
            label={t.slow}
            checked={slow}
            onChange={(checked) => {
              setSlow(checked);
              restart(checked);
            }}
          />
          <CheckboxCondition
            label={t.field}
            checked={field}
            onChange={(checked) => {
              setField(checked);
              restart();
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="notify-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative flex w-full max-w-md flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
            <div inert={asking || phoneSettings} className="contents">
              {screen === "shelf" ? (
                <div className="flex-1 overflow-y-auto p-5">
                  <p className="text-caption text-canvas-muted">{t.library}</p>
                  <h2 className="mt-1 text-title font-medium">{t.shelf}</h2>
                  <p className="mt-1 text-body-sm text-canvas-muted">{t.loans}</p>
                  <section aria-labelledby="notify-loans" className="mt-5">
                    <h3 id="notify-loans" className="text-caption font-medium text-canvas-muted">
                      {t.loansHeading}
                    </h3>
                    <ul className="mt-2 grid gap-3">
                      {t.books.map((book, index) => (
                        <BookRow
                          key={book.title}
                          book={book}
                          tone={COVERS[index]!}
                          status={t.due}
                          alert={saved.loan ? t.loanAlert(saved.lead) : null}
                          off={t.alertOff}
                        />
                      ))}
                    </ul>
                  </section>
                  <section aria-labelledby="notify-reserved" className="mt-5">
                    <h3 id="notify-reserved" className="text-caption font-medium text-canvas-muted">
                      {t.reservedHeading}
                    </h3>
                    <ul className="mt-2">
                      <BookRow
                        book={t.reserved}
                        tone={COVERS[2]!}
                        status={t.reservedStatus}
                        alert={saved.arrival ? t.arrivalAlert : null}
                        off={t.alertOff}
                      />
                    </ul>
                  </section>
                  <section
                    aria-labelledby="notify-current"
                    className="mt-5 rounded-control bg-canvas p-4"
                  >
                    <h3 id="notify-current" className="text-body-sm font-semibold">
                      {t.current}
                    </h3>
                    {!allowed ? (
                      <p className="mt-2 text-body-sm font-medium text-canvas-danger">
                        {t.phoneOff}
                      </p>
                    ) : enabled.length === 0 ? (
                      <p className="mt-2 text-body-sm text-canvas-muted">{t.none}</p>
                    ) : (
                      <ul className="mt-2 grid gap-1 text-body-sm">
                        {enabled.map((key) => (
                          <li key={key}>{t.options[key].label}</li>
                        ))}
                      </ul>
                    )}
                    {saved.quiet && (
                      <p className="mt-3 text-caption text-canvas-muted">
                        {t.quietOn(hour(saved.quietFrom), hour(saved.quietTo))}
                      </p>
                    )}
                    {field && (
                      <p className="mt-3 text-caption text-canvas-muted">{t.sendTo(saved.email)}</p>
                    )}
                  </section>
                  <button
                    type="button"
                    onClick={openSettings}
                    className="mt-4 flex min-h-12 w-full items-center justify-between rounded-control border border-canvas-muted/30 px-4 text-body-sm font-medium hover:bg-canvas"
                  >
                    {t.settingsLink}
                    <span className="flex items-center gap-2 text-caption font-normal text-canvas-muted">
                      {t.onCount(enabled.length)}
                      <span aria-hidden="true" className="text-body-sm">
                        ›
                      </span>
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  <header className="flex min-h-14 items-center gap-1 border-b border-canvas-muted/20 px-2">
                    <button
                      ref={backButton}
                      type="button"
                      aria-label={t.back}
                      onClick={leave}
                      className="grid size-11 place-items-center rounded-control hover:bg-canvas"
                    >
                      <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                        <path
                          d="M12.5 4.5 7 10l5.5 5.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <h2 className="flex-1 text-body font-semibold">{t.heading}</h2>
                    {!instant && (
                      <button
                        type="button"
                        onClick={() => saveAll()}
                        disabled={!dirty || saving}
                        aria-disabled={saving || undefined}
                        className="mr-2 min-h-10 rounded-control bg-canvas-ink px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85 disabled:bg-canvas-muted/30 disabled:text-canvas-muted"
                      >
                        {saving ? t.saving : t.save}
                      </button>
                    )}
                  </header>
                  <div className="flex-1 overflow-y-auto px-5 pb-6">
                    <p role="status" className="empty:hidden">
                      {failed && (
                        <span className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-control bg-canvas-danger/10 px-3 py-2 text-body-sm font-medium text-canvas-danger">
                          {t.failed}
                          <button
                            ref={retryButton}
                            type="button"
                            onClick={() => saveAll()}
                            className="min-h-9 underline underline-offset-2"
                          >
                            {t.retry}
                          </button>
                        </span>
                      )}
                    </p>
                    <div
                      className={`mt-3 flex items-center gap-3 rounded-control px-3 py-2 text-body-sm ${allowed ? "bg-canvas" : "bg-canvas-danger/10 text-canvas-danger"}`}
                    >
                      <p className="min-w-0 flex-1">
                        <span className="block font-medium">
                          {allowed ? t.phoneAllowed : t.phoneBlocked}
                        </span>
                        {!allowed && <span className="block text-caption">{t.phoneOff}</span>}
                      </p>
                      <button
                        ref={phoneButton}
                        type="button"
                        onClick={() => setPhoneSettings(true)}
                        className="min-h-9 shrink-0 rounded-control px-2 text-caption font-medium text-canvas-ink underline underline-offset-2"
                      >
                        {t.openPhoneSettings}
                      </button>
                    </div>
                    <ul className="divide-y divide-canvas-muted/20">
                      {OPTIONS.map((key) => {
                        const waiting = pending.includes(key);
                        return (
                          <li key={key} className="py-4">
                            <Switch
                              label={t.options[key].label}
                              description={waiting ? t.saving : t.options[key].description}
                              checked={draft[key]}
                              disabled={waiting || saving}
                              onCheckedChange={(value) =>
                                instant
                                  ? toggleInstant(key, value)
                                  : setDraft((current) => ({ ...current, [key]: value }))
                              }
                            />
                            {key === "loan" && draft.loan && (
                              <label className="mt-3 flex items-center justify-between gap-3 text-body-sm">
                                {t.leadLabel}
                                <select
                                  value={draft.lead}
                                  disabled={saving}
                                  onChange={(event) => change("lead", Number(event.target.value))}
                                  className={select}
                                >
                                  {LEADS.map((days) => (
                                    <option key={days} value={days}>
                                      {t.leadOption(days)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            )}
                          </li>
                        );
                      })}
                      <li className="py-4">
                        <Switch
                          label={t.quiet}
                          description={t.quietHint}
                          checked={draft.quiet}
                          disabled={saving}
                          onCheckedChange={(value) => change("quiet", value)}
                        />
                        {draft.quiet && (
                          <div className="mt-3 flex items-center gap-2 text-body-sm">
                            <label className="flex flex-1 items-center gap-2">
                              <span className="shrink-0 text-canvas-muted">{t.quietFrom}</span>
                              <select
                                value={draft.quietFrom}
                                disabled={saving}
                                onChange={(event) =>
                                  change("quietFrom", Number(event.target.value))
                                }
                                className={`${select} flex-1`}
                              >
                                {HOURS.map((value) => (
                                  <option key={value} value={value}>
                                    {hour(value)}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <label className="flex flex-1 items-center gap-2">
                              <span className="shrink-0 text-canvas-muted">{t.quietTo}</span>
                              <select
                                value={draft.quietTo}
                                disabled={saving}
                                onChange={(event) => change("quietTo", Number(event.target.value))}
                                className={`${select} flex-1`}
                              >
                                {HOURS.map((value) => (
                                  <option key={value} value={value}>
                                    {hour(value)}
                                  </option>
                                ))}
                              </select>
                            </label>
                          </div>
                        )}
                        {draft.quiet && draft.quietFrom === draft.quietTo && (
                          <p className="mt-2 text-caption font-medium text-canvas-warning">
                            {t.quietSame}
                          </p>
                        )}
                      </li>
                    </ul>
                    <section aria-labelledby="notify-preview" className="mb-4">
                      <h3
                        id="notify-preview"
                        className="text-caption font-medium text-canvas-muted"
                      >
                        {t.preview}
                      </h3>
                      {allowed && draft.quiet && (
                        <p className="mt-1 text-caption text-canvas-muted">
                          {t.quietPreview(hour(draft.quietFrom), hour(draft.quietTo))}
                        </p>
                      )}
                      {!allowed && (
                        <p className="mt-1 text-caption font-medium text-canvas-danger">
                          {t.previewBlocked}
                        </p>
                      )}
                      {OPTIONS.some((key) => draft[key]) ? (
                        <ul className="mt-2 grid gap-2">
                          {OPTIONS.filter((key) => draft[key])
                            .slice(0, 2)
                            .map((key) => (
                              <li
                                key={key}
                                className={`flex gap-3 rounded-control bg-canvas p-3 text-body-sm ${allowed ? "" : "opacity-50"}`}
                              >
                                <span
                                  aria-hidden="true"
                                  className="grid size-8 shrink-0 place-items-center rounded-control bg-canvas-success text-caption font-semibold text-canvas-raised"
                                >
                                  {t.library.slice(0, 1)}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex justify-between gap-2 text-caption text-canvas-muted">
                                    {t.library}
                                    <span className="flex items-center gap-1">
                                      {draft.quiet && (
                                        <svg
                                          role="img"
                                          aria-label={t.silent}
                                          viewBox="0 0 16 16"
                                          className="size-3.5"
                                        >
                                          <path
                                            d="M8 2.5a3.5 3.5 0 0 0-3.5 3.5v2.5L3 10.5h10l-1.5-2V6A3.5 3.5 0 0 0 8 2.5ZM6.5 12.5a1.5 1.5 0 0 0 3 0M2.5 2.5l11 11"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.2"
                                            strokeLinejoin="round"
                                          />
                                        </svg>
                                      )}
                                      {t.now}
                                    </span>
                                  </span>
                                  <span className="block">
                                    {key === "loan" ? t.loanSample(draft.lead) : t.samples[key]}
                                  </span>
                                </span>
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-body-sm text-canvas-muted">{t.none}</p>
                      )}
                    </section>
                    {field && (
                      <div className="border-t border-canvas-muted/20 pt-4">
                        <label className="block text-body-sm font-medium">
                          {t.email}
                          <input
                            ref={emailField}
                            type="email"
                            autoComplete="off"
                            value={draft.email}
                            disabled={saving}
                            aria-invalid={emailInvalid}
                            aria-describedby="notify-email-error"
                            onChange={(event) => {
                              setEmailInvalid(false);
                              setDraft((current) => ({
                                ...current,
                                email: event.target.value.trim(),
                              }));
                            }}
                            onBlur={instant ? saveEmailInstant : undefined}
                            className="mt-1 h-11 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm focus:border-canvas-ink focus:outline-none aria-invalid:border-2 aria-invalid:border-canvas-danger"
                          />
                        </label>
                        <p
                          id="notify-email-error"
                          className="mt-1 min-h-5 text-caption font-medium text-canvas-danger"
                        >
                          {emailInvalid ? t.emailError : ""}
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            {asking && (
              <div className="absolute inset-0 z-30 grid place-items-center bg-canvas-ink/30 p-4">
                <div
                  role="alertdialog"
                  aria-modal="true"
                  aria-labelledby="notify-ask-title"
                  aria-describedby="notify-ask-body"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setAsking(false);
                      focusLater(backButton);
                    }
                    keepTabInside(event);
                  }}
                  className="w-full max-w-sm rounded-surface bg-canvas-raised p-5 shadow-overlay"
                >
                  <h3 id="notify-ask-title" className="text-body font-semibold">
                    {t.dialog.title}
                  </h3>
                  <p id="notify-ask-body" className="mt-2 text-body-sm text-canvas-muted">
                    {t.dialog.description}
                  </p>
                  <div className="mt-5 grid gap-2">
                    <button
                      type="button"
                      // Saving keeps the work, so it is the default answer.
                      autoFocus
                      onClick={() => {
                        setAsking(false);
                        saveAll(() => goToShelf());
                      }}
                      className="min-h-11 rounded-control bg-canvas-ink px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                    >
                      {t.dialog.save}
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => goToShelf(true)}
                        className="min-h-11 rounded-control px-4 text-body-sm font-medium hover:bg-canvas"
                      >
                        {t.dialog.discard}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAsking(false);
                          focusLater(backButton);
                        }}
                        className="min-h-11 rounded-control px-4 text-body-sm font-medium hover:bg-canvas"
                      >
                        {t.dialog.cancel}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {phoneSettings && (
              <div className="absolute inset-0 z-30 flex flex-col justify-end bg-canvas-ink/30">
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="notify-phone-title"
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setPhoneSettings(false);
                      focusLater(phoneButton);
                    }
                    keepTabInside(event);
                  }}
                  className="rounded-t-surface bg-canvas p-5 shadow-overlay"
                >
                  <p className="text-caption text-canvas-muted">{t.phoneSettingsApp}</p>
                  <h3 id="notify-phone-title" className="mt-1 text-body font-semibold">
                    {t.phoneSettingsTitle(t.library)}
                  </h3>
                  <div className="mt-4 rounded-control bg-canvas-raised px-4 py-3">
                    <Switch
                      label={t.allowNotifications}
                      checked={allowed}
                      onCheckedChange={setAllowed}
                    />
                  </div>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => {
                      setPhoneSettings(false);
                      showToast(allowed ? t.phoneOnToast : t.phoneOffToast);
                      focusLater(phoneButton);
                    }}
                    className="mt-4 min-h-11 w-full rounded-control bg-canvas-ink px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                  >
                    {t.backToApp}
                  </button>
                </div>
              </div>
            )}
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** A book on the shelf, with whether a notification will come for it. */
function BookRow({
  book,
  tone,
  status,
  alert,
  off,
}: {
  readonly book: { readonly title: string; readonly author: string };
  readonly tone: string;
  readonly status: string;
  readonly alert: string | null;
  readonly off: string;
}) {
  return (
    <li className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className={`grid h-12 w-9 shrink-0 place-items-center rounded-control text-caption font-semibold ${tone}`}
      >
        {book.title.slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-sm font-medium">{book.title}</p>
        <p className="truncate text-caption text-canvas-muted">
          {book.author} · {status}
        </p>
      </div>
      <span
        className={`flex shrink-0 items-center gap-1 text-caption ${alert ? "text-canvas-ink" : "text-canvas-muted"}`}
      >
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5">
          <path
            d="M8 2.5a3.5 3.5 0 0 0-3.5 3.5v2.5L3 10.5h10l-1.5-2V6A3.5 3.5 0 0 0 8 2.5ZM6.5 12.5a1.5 1.5 0 0 0 3 0"
            fill={alert ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {!alert && <path d="m2.5 2.5 11 11" stroke="currentColor" strokeWidth="1.2" />}
        </svg>
        {alert ?? off}
      </span>
    </li>
  );
}
