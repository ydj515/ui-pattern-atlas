import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react";

import { useMessages } from "@/shared/i18n/messages";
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

type Method = (typeof GUIDE_RULES.codeGuide.methods)[number];
const METHODS = GUIDE_RULES.codeGuide.methods;

/** Where people sign in: the app on the phone the code goes to, their laptop, a shared PC. */
type Device = "phone" | "laptop" | "shared";
const DEVICES: readonly Device[] = ["phone", "laptop", "shared"];

export const CODE = "482913";
const LENGTH = CODE.length;
// Each "send again" sends the next code; only the newest one signs in. A day allows as many
// sends as there are codes, the first included.
const CODES: readonly string[] = [CODE, "730516", "159284", "604371", "281947"];
/** Seconds a code works for, tries before it stops working, and the wait between sends. */
const VALID_FOR = 180;
const MAX_TRIES = 5;
const RESEND_WAIT = 30;
/** Seconds the mail's sign-in link works for, as the mail says. */
const LINK_VALID_FOR = 600;

type Problem = "wrong" | "old" | "expired" | "locked" | "resent";

/**
 * A deadline this many seconds away, and the whole seconds left to it. Setting it again starts a
 * new deadline from that moment; `over` tells from the clock, not the display, whether it passed.
 */
function useDeadline(seconds = 0) {
  const [until, setUntil] = useState(() => Date.now() + seconds * 1000);
  const [now, setNow] = useState(() => Date.now());
  const running = until > now;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [running]);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  function start(next: number) {
    const at = Date.now();
    setNow(at);
    setUntil(at + next * 1000);
  }
  return { left, start, over: () => Date.now() >= until } as const;
}

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

// Catalog entries for what the demo uses: the code boxes, the code sent by text, the sign-in
// link by mail, and the notice when the link opens elsewhere.
const relatedSlugs = GUIDE_RULES.codeGuide.related;

export function SignInCodeGuidePage() {
  const t = useMessages().codeGuide;
  const [device, setDevice] = useState<Device>("phone");
  const [reader, setReader] = useState(false);
  const [method, setMethod] = useState<Method>("boxes");
  const [code, setCode] = useState("");
  // How many codes have gone out, what is wrong with the last try, and how many tries missed.
  const [sends, setSends] = useState(1);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [misses, setMisses] = useState(0);
  // The first code goes out as the screen opens.
  const valid = useDeadline(VALID_FOR);
  const wait = useDeadline();
  const link = useDeadline(LINK_VALID_FOR);
  const validLeft = valid.left;
  const waitLeft = wait.left;
  const [keep, setKeep] = useState(false);
  const screenHeading = useRef<HTMLHeadingElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  // A new text shows at the bottom of the thread, as a messages app scrolls to it.
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [sends]);
  const current = CODES[sends - 1]!;
  const wrong = problem !== null && problem !== "resent";
  const locked = problem === "locked";
  const [signedIn, setSignedIn] = useState(false);
  const [spoken, setSpoken] = useState<readonly string[]>([]);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  function speak(line: string) {
    if (reader) setSpoken((current) => [...current, line].slice(-4));
  }

  function fail(next: Problem, line: string) {
    setProblem(next);
    speak(line);
  }

  function enter(next: string) {
    if (locked) return;
    const clean = next.replace(/\D/g, "").slice(0, LENGTH);
    setCode(clean);
    setProblem(null);
    if (clean.length < LENGTH) return;
    if (valid.over()) return fail("expired", t.expired);
    if (clean === current) {
      setSignedIn(true);
      speak(t.signedIn);
      return;
    }
    if (CODES.slice(0, sends - 1).includes(clean)) return fail("old", t.oldCode);
    const missed = misses + 1;
    setMisses(missed);
    if (missed >= MAX_TRIES) fail("locked", t.locked(MAX_TRIES));
    else fail("wrong", t.wrong);
  }

  /** Sends the next code: the clock and the tries start over, and the old code stops working. */
  function resend() {
    setSends((count) => Math.min(count + 1, CODES.length));
    setCode("");
    setMisses(0);
    setProblem("resent");
    valid.start(VALID_FOR);
    wait.start(RESEND_WAIT);
    speak(t.resent);
  }

  function resendMail() {
    wait.start(RESEND_WAIT);
    link.start(LINK_VALID_FOR);
    showToast(t.mailResent);
  }

  /** Signs out; the codes already sent today stay sent, so the daily limit holds. */
  function logOut() {
    setCode("");
    setProblem(null);
    setMisses(0);
    setKeep(false);
    setSignedIn(false);
    setSpoken([]);
    showToast(t.loggedOut);
    requestAnimationFrame(() => screenHeading.current?.focus());
  }

  function openLink() {
    // An expired link signs in nowhere, whichever device opens it.
    if (link.over()) {
      showToast(t.linkExpired);
      return;
    }
    // The link signs in the browser that opens it: only the device that has the mail.
    if (device === "shared") {
      showToast(t.elsewhere);
      return;
    }
    setSignedIn(true);
  }

  function restart() {
    setCode("");
    setProblem(null);
    setMisses(0);
    setSends(1);
    valid.start(VALID_FOR);
    wait.start(0);
    link.start(LINK_VALID_FOR);
    setKeep(false);
    setSignedIn(false);
    setSpoken([]);
  }

  function reset() {
    setDevice("phone");
    setReader(false);
    setMethod("boxes");
    setToast(null);
    restart();
  }

  // The mail opens on the device people sign in on, except on a shared PC where it stays on the
  // phone. Text messages always come to the phone.
  const inbox = method === "link" ? (device === "shared" ? "phone" : device) : "phone";
  const browser = device !== "phone";
  // The keyboard offers the code only while it can still sign in.
  const autofill =
    method === "single" && device === "phone" && !signedIn && !locked && validLeft > 0;
  const place = inbox === device ? t.here[device] : t.myPhone;
  const app = t.apps[method === "link" ? "mail" : "messages"];
  // Staying signed in, which a shared PC should not.
  const keepBox = (
    <div className="mt-3">
      <label className="flex min-h-10 items-center gap-2 text-body-sm">
        <input
          type="checkbox"
          checked={keep}
          aria-describedby={device === "shared" ? "keep-note" : undefined}
          onChange={(event) => setKeep(event.target.checked)}
          className="size-4 accent-canvas-office"
        />
        {t.keep}
      </label>
      {device === "shared" && (
        <p
          id="keep-note"
          className={`text-caption ${keep ? "font-medium text-canvas-warning" : "text-canvas-muted"}`}
        >
          {t.keepShared}
        </p>
      )}
    </div>
  );

  const facts = { device, reader };
  const recommendation = recommend(GUIDE_RULES.codeGuide, facts);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[t.summary[device], reader ? t.summary.reader : t.summary.sighted]}
        >
          <SegmentedCondition
            label={t.device}
            options={DEVICES.map((value) => ({ value, label: t.devices[value] }))}
            value={device}
            onChange={(value) => {
              setDevice(value);
              restart();
            }}
          />
          <CheckboxCondition
            label={t.reader}
            checked={reader}
            onChange={(checked) => {
              setReader(checked);
              restart();
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="code-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative flex w-full max-w-3xl flex-col gap-3 md:flex-row md:justify-center md:gap-6">
            <section
              aria-label={`${place} · ${app}`}
              className="flex shrink-0 flex-col overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:h-[36rem] md:w-64"
            >
              <header className="flex min-h-11 items-center justify-between border-b border-canvas-muted/15 px-4 text-caption text-canvas-muted">
                <span className="font-medium text-canvas-ink">{app}</span>
                <span>{place}</span>
              </header>
              <div ref={thread} className="flex-1 overflow-y-auto p-3 max-md:max-h-44">
                {method === "link" ? (
                  <article className="rounded-control border border-canvas-muted/20 p-3">
                    <p className="text-caption text-canvas-muted">{t.office}</p>
                    <h3 className="mt-1 text-body-sm font-semibold">{t.mailTitle}</h3>
                    <p className="mt-1 text-caption">{t.mailBody}</p>
                    <button
                      type="button"
                      onClick={openLink}
                      disabled={signedIn}
                      className="mt-3 min-h-10 w-full rounded-control bg-canvas-office px-3 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-office/90 disabled:bg-canvas-muted/20 disabled:text-canvas-muted"
                    >
                      {t.mailButton}
                    </button>
                  </article>
                ) : (
                  <ol className="grid gap-2">
                    {CODES.slice(0, sends).map((sent) => (
                      <li
                        key={sent}
                        className="mr-6 rounded-control rounded-tl-none bg-canvas px-3 py-2"
                      >
                        <p className="text-caption text-canvas-muted">{t.office}</p>
                        <p className="mt-0.5 text-body-sm">{t.sms(sent)}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
            <section
              aria-labelledby="code-screen"
              className={`relative flex flex-col overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:h-[36rem] ${browser ? "md:w-96" : "md:w-80"}`}
            >
              {browser ? (
                <div
                  aria-hidden="true"
                  className="flex min-h-10 items-center gap-2 border-b border-canvas-muted/15 bg-canvas-muted/10 px-3"
                >
                  <span className="flex gap-1">
                    <span className="size-2 rounded-full bg-canvas-muted/40" />
                    <span className="size-2 rounded-full bg-canvas-muted/40" />
                    <span className="size-2 rounded-full bg-canvas-muted/40" />
                  </span>
                  <span className="flex-1 truncate rounded-full bg-canvas-raised px-3 py-0.5 text-caption text-canvas-muted">
                    {t.address}
                  </span>
                </div>
              ) : (
                <p
                  aria-hidden="true"
                  className="flex min-h-8 items-center justify-between px-5 text-caption font-medium tabular-nums"
                >
                  <span>9:41</span>
                  <span>LTE</span>
                </p>
              )}
              <div className="flex flex-1 flex-col px-5 pt-6 pb-5">
                <p className="text-body-sm font-semibold text-canvas-office">{t.office}</p>
                {signedIn ? (
                  <div role="status" className="mt-6">
                    <h2 id="code-screen" className="text-title font-semibold">
                      {t.signedIn}
                    </h2>
                    <p className="mt-2 text-body-sm text-canvas-muted">{t.welcome}</p>
                    <p className="mt-4 rounded-control bg-canvas px-3 py-2 text-body-sm">
                      {t.booking}
                    </p>
                    <p className="mt-3 text-caption text-canvas-muted">
                      {keep ? t.kept : t.notKept}
                    </p>
                    <button
                      type="button"
                      onClick={logOut}
                      className="mt-2 min-h-10 rounded-control border border-canvas-muted/40 px-3 text-body-sm hover:bg-canvas"
                    >
                      {t.logout}
                    </button>
                  </div>
                ) : method === "link" ? (
                  <div className="mt-6">
                    <h2
                      id="code-screen"
                      ref={screenHeading}
                      tabIndex={-1}
                      className="text-title font-semibold outline-none"
                    >
                      {t.linkTitle}
                    </h2>
                    <p className="mt-2 text-body-sm text-canvas-muted">{t.linkBody}</p>
                    {device === "shared" && (
                      <p className="mt-4 text-body-sm text-canvas-warning">{t.noMail}</p>
                    )}
                    <button
                      type="button"
                      disabled={waitLeft > 0}
                      onClick={resendMail}
                      className="mt-4 min-h-10 text-caption font-medium underline underline-offset-2 disabled:text-canvas-muted disabled:no-underline"
                    >
                      {waitLeft > 0 ? t.resendIn(waitLeft) : t.resendMail}
                    </button>
                    {keepBox}
                  </div>
                ) : (
                  <div className="mt-6">
                    <h2
                      id="code-screen"
                      ref={screenHeading}
                      tabIndex={-1}
                      className="text-title font-semibold outline-none"
                    >
                      {t.codeTitle}
                    </h2>
                    <p className="mt-2 text-body-sm text-canvas-muted">{t.sent}</p>
                    <div className="mt-6">
                      {method === "boxes" ? (
                        <CodeBoxes
                          value={code}
                          invalid={wrong}
                          disabled={locked}
                          onChange={enter}
                          onFocusBox={(index) => speak(t.speakBox(index + 1, LENGTH))}
                        />
                      ) : (
                        <input
                          aria-label={t.codeDigits(LENGTH)}
                          aria-describedby="code-error"
                          aria-invalid={wrong || undefined}
                          disabled={locked}
                          value={code}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={LENGTH}
                          placeholder={t.codeHint}
                          onChange={(event) => enter(event.target.value)}
                          onFocus={() => speak(t.speakSingle(LENGTH))}
                          className="min-h-12 w-full rounded-control border border-canvas-muted/40 px-3 disabled:bg-canvas text-title font-semibold tracking-widest tabular-nums placeholder:text-body-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-canvas-muted/80 focus:border-canvas-office focus:outline-none aria-invalid:border-canvas-danger"
                        />
                      )}
                      <p id="code-error" aria-live="polite" className="mt-2 min-h-5 text-caption">
                        {problem === "resent" ? (
                          <span className="text-canvas-success">{t.resent}</span>
                        ) : problem === "wrong" ? (
                          <>
                            <span className="text-canvas-danger">{t.wrong}</span>{" "}
                            <span className="text-canvas-muted">
                              {t.triesLeft(MAX_TRIES - misses)}
                            </span>
                          </>
                        ) : (
                          problem && (
                            <span className="text-canvas-danger">
                              {problem === "old"
                                ? t.oldCode
                                : problem === "expired"
                                  ? t.expired
                                  : t.locked(MAX_TRIES)}
                            </span>
                          )
                        )}
                      </p>
                    </div>
                    <p className="flex flex-wrap items-center justify-between gap-x-3 text-caption text-canvas-muted">
                      <span className="tabular-nums">
                        {validLeft > 0 ? t.timeLeft(clock(validLeft)) : t.timeUp}
                      </span>
                      {sends === CODES.length ? (
                        <span className="min-h-10 content-center">{t.sendLimit(CODES.length)}</span>
                      ) : (
                        <button
                          type="button"
                          disabled={waitLeft > 0}
                          onClick={resend}
                          className="min-h-10 font-medium text-canvas-ink underline underline-offset-2 disabled:text-canvas-muted disabled:no-underline"
                        >
                          {waitLeft > 0 ? t.resendIn(waitLeft) : t.resendLeft(CODES.length - sends)}
                        </button>
                      )}
                    </p>
                    {keepBox}
                  </div>
                )}
                {(autofill || reader) && (
                  <div className="-mx-5 mt-auto -mb-5">
                    {autofill && (
                      <div className="flex justify-center border-t border-canvas-muted/15 bg-canvas-muted/10 px-3 py-2">
                        <button
                          type="button"
                          onClick={() => enter(current)}
                          className="min-h-10 rounded-full bg-canvas-raised px-4 text-body-sm shadow-overlay hover:bg-canvas"
                        >
                          {t.autofill(current)}
                        </button>
                      </div>
                    )}
                    {reader && (
                      <div className="border-t border-canvas-muted/15 px-5 py-3">
                        <p className="text-caption font-medium">{t.readerLog}</p>
                        <ol
                          aria-label={t.readerLog}
                          className="mt-1 grid gap-0.5 text-caption text-canvas-muted"
                        >
                          {spoken.length === 0 ? (
                            <li>{t.readerEmpty}</li>
                          ) : (
                            spoken.map((line, index) => <li key={index}>{line}</li>)
                          )}
                        </ol>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </section>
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

/** The code split into one box per digit: typing moves on, Backspace goes back, pasting fills. */
function CodeBoxes({
  value,
  invalid,
  disabled,
  onChange,
  onFocusBox,
}: {
  readonly value: string;
  readonly invalid: boolean;
  readonly disabled: boolean;
  readonly onChange: (value: string) => void;
  readonly onFocusBox: (index: number) => void;
}) {
  const t = useMessages().codeGuide;
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length: LENGTH }, (_, index) => value[index] ?? "");

  function commit(next: string, focus: number) {
    onChange(next);
    refs.current[Math.min(focus, LENGTH - 1)]?.focus();
  }

  function type(index: number, typed: string) {
    // Delete or Cut empties the box: its digit goes, as with Backspace.
    if (typed === "") {
      if (digits[index]) commit(value.slice(0, index) + value.slice(index + 1), index);
      return;
    }
    let added = typed.replace(/\D/g, "");
    if (!added) return;
    const old = digits[index];
    // A box that kept its digit holds the old one and the new one; only the new one counts.
    if (old && added.length === 2 && added.includes(old)) {
      added = added.startsWith(old) ? added.slice(1) : added.slice(0, 1);
    }
    // No empty box is skipped: a digit typed past the end goes in the first empty one.
    const at = Math.min(index, value.length);
    if (old && added.length === 1) {
      commit(value.slice(0, at) + added + value.slice(at + 1), at + 1);
      return;
    }
    const next = (value.slice(0, at) + added + value.slice(at + added.length)).slice(0, LENGTH);
    commit(next, at + added.length);
  }

  function key(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Backspace") return;
    event.preventDefault();
    const target = digits[index] ? index : index - 1;
    if (target < 0) return;
    commit(value.slice(0, target) + value.slice(target + 1), target);
  }

  function paste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
    commit(pasted, pasted.length);
  }

  return (
    <div
      role="group"
      aria-label={t.codeLabel}
      aria-describedby="code-error"
      className="flex gap-1.5"
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(element) => {
            refs.current[index] = element;
          }}
          value={digit}
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
          aria-label={t.boxLabel(index + 1, LENGTH)}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          onChange={(event) => type(index, event.target.value)}
          onKeyDown={(event) => key(index, event)}
          onPaste={paste}
          onFocus={(event) => {
            event.target.select();
            onFocusBox(index);
          }}
          className="h-12 w-full min-w-0 rounded-control border border-canvas-muted/40 disabled:bg-canvas text-center text-title font-semibold tabular-nums focus:border-canvas-office focus:outline-none aria-invalid:border-canvas-danger"
        />
      ))}
    </div>
  );
}
