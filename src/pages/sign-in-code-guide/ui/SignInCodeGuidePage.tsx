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

type Method = "boxes" | "single" | "link";
const METHODS: readonly Method[] = ["boxes", "single", "link"];

/** Where people sign in: the app on the phone the code goes to, their laptop, a shared PC. */
type Device = "phone" | "laptop" | "shared";
const DEVICES: readonly Device[] = ["phone", "laptop", "shared"];

export const CODE = "482913";
const LENGTH = CODE.length;

// Catalog entries for what the demo uses: the code boxes, the code sent by text, the sign-in
// link by mail, and the notice when the link opens elsewhere.
const relatedSlugs = ["otp-input", "phone-verification", "magic-link", "text-field", "toast"];

export function SignInCodeGuidePage() {
  const t = useMessages().codeGuide;
  const [device, setDevice] = useState<Device>("phone");
  const [reader, setReader] = useState(false);
  const [method, setMethod] = useState<Method>("boxes");
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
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

  function enter(next: string) {
    const clean = next.replace(/\D/g, "").slice(0, LENGTH);
    setCode(clean);
    setWrong(false);
    if (clean.length < LENGTH) return;
    if (clean === CODE) {
      setSignedIn(true);
      speak(t.signedIn);
    } else {
      setWrong(true);
      speak(t.wrong);
    }
  }

  function openLink() {
    // The link signs in the browser that opens it: only the device that has the mail.
    if (device === "shared") {
      showToast(t.elsewhere);
      return;
    }
    setSignedIn(true);
  }

  function restart() {
    setCode("");
    setWrong(false);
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

  const choice: Method = reader
    ? "single"
    : device === "phone"
      ? "single"
      : device === "laptop"
        ? "link"
        : "boxes";
  const reason = reader ? "reader" : device;
  // The mail opens on the device people sign in on, except on a shared PC where it stays on the
  // phone. Text messages always come to the phone.
  const inbox = method === "link" ? (device === "shared" ? "phone" : device) : "phone";
  const browser = device !== "phone";
  const autofill = method === "single" && device === "phone" && !signedIn;
  const place = inbox === device ? t.here[device] : t.myPhone;
  const app = t.apps[method === "link" ? "mail" : "messages"];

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
              <div className="flex-1 p-3">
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
                  <article className="mr-6 rounded-control rounded-tl-none bg-canvas px-3 py-2">
                    <p className="text-caption text-canvas-muted">{t.office}</p>
                    <p className="mt-0.5 text-body-sm">{t.sms(CODE)}</p>
                  </article>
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
                  </div>
                ) : method === "link" ? (
                  <div className="mt-6">
                    <h2 id="code-screen" className="text-title font-semibold">
                      {t.linkTitle}
                    </h2>
                    <p className="mt-2 text-body-sm text-canvas-muted">{t.linkBody}</p>
                    {device === "shared" && (
                      <p className="mt-4 text-body-sm text-canvas-warning">{t.noMail}</p>
                    )}
                  </div>
                ) : (
                  <div className="mt-6">
                    <h2 id="code-screen" className="text-title font-semibold">
                      {t.codeTitle}
                    </h2>
                    <p className="mt-2 text-body-sm text-canvas-muted">{t.sent}</p>
                    <div className="mt-6">
                      {method === "boxes" ? (
                        <CodeBoxes
                          value={code}
                          invalid={wrong}
                          onChange={enter}
                          onFocusBox={(index) => speak(t.speakBox(index + 1, LENGTH))}
                        />
                      ) : (
                        <input
                          aria-label={t.codeLabel}
                          aria-describedby="code-error"
                          aria-invalid={wrong || undefined}
                          value={code}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          maxLength={LENGTH}
                          placeholder={t.codeHint}
                          onChange={(event) => enter(event.target.value)}
                          onFocus={() => speak(t.speakSingle(LENGTH))}
                          className="min-h-12 w-full rounded-control border border-canvas-muted/40 px-3 text-title font-semibold tracking-widest tabular-nums placeholder:text-body-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-canvas-muted/80 focus:border-canvas-office focus:outline-none aria-invalid:border-canvas-danger"
                        />
                      )}
                      <p id="code-error" aria-live="polite" className="mt-2 min-h-5 text-caption">
                        {wrong && <span className="text-canvas-danger">{t.wrong}</span>}
                      </p>
                    </div>
                    <p className="text-caption text-canvas-muted">{t.expires}</p>
                  </div>
                )}
                {(autofill || reader) && (
                  <div className="-mx-5 mt-auto -mb-5">
                    {autofill && (
                      <div className="flex justify-center border-t border-canvas-muted/15 bg-canvas-muted/10 px-3 py-2">
                        <button
                          type="button"
                          onClick={() => enter(CODE)}
                          className="min-h-10 rounded-full bg-canvas-raised px-4 text-body-sm shadow-overlay hover:bg-canvas"
                        >
                          {t.autofill(CODE)}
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
        choice={t[choice]}
        reason={t.reasons[reason]}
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
  onChange,
  onFocusBox,
}: {
  readonly value: string;
  readonly invalid: boolean;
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
    const added = typed.replace(/\D/g, "");
    if (!added) return;
    const next = (value.slice(0, index) + added).slice(0, LENGTH);
    commit(next, index + added.length);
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
          onChange={(event) => type(index, event.target.value)}
          onKeyDown={(event) => key(index, event)}
          onPaste={paste}
          onFocus={(event) => {
            event.target.select();
            onFocusBox(index);
          }}
          className="h-12 w-full min-w-0 rounded-control border border-canvas-muted/40 text-center text-title font-semibold tabular-nums focus:border-canvas-office focus:outline-none aria-invalid:border-canvas-danger"
        />
      ))}
    </div>
  );
}
