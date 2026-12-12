import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";

import { emailProblem } from "@/pages/signup-guide/model/signup";

/** Seconds before a mail can be sent again, so one click cannot flood an inbox. */
export const RESEND_WAIT = 30;

/** The registered account's password, which the guide's conditions spell out. */
export const ACCOUNT_PASSWORD = "hangang77";

/** Wrong passwords in a row before log-in is locked for a while. */
export const MAX_TRIES = 5;

/** A countdown that starts when a mail goes out; the button waits until it reaches zero. */
function useCooldown() {
  const [left, setLeft] = useState(0);
  const running = left > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setLeft((current) => Math.max(0, current - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return [left, () => setLeft(RESEND_WAIT)] as const;
}

/** How long log-in stays locked after too many wrong passwords, as the message says. */
const LOCK_MS = 10 * 60 * 1000;

/**
 * The demo account's log-in state, kept by the guide so it outlasts the log-in screen: wrong
 * tries, a lock that ends after ten minutes, and the wait before another reset mail.
 */
export function useDemoAccount() {
  const [tries, setTries] = useState(0);
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [cooldown, startCooldown] = useCooldown();
  useEffect(() => {
    if (lockedUntil === null) return;
    const timer = setTimeout(
      () => {
        setTries(0);
        setLockedUntil(null);
      },
      Math.max(0, lockedUntil - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [lockedUntil]);
  function miss() {
    const next = tries + 1;
    setTries(next);
    if (next >= MAX_TRIES) setLockedUntil(Date.now() + LOCK_MS);
  }
  function clear() {
    setTries(0);
    setLockedUntil(null);
  }
  return { tries, miss, clear, cooldown, startCooldown };
}

export type DemoAccount = ReturnType<typeof useDemoAccount>;

/** The club's next run, as the club page and the welcome screen show it. */
export function NextRun({
  going,
  onToggle,
}: {
  readonly going?: boolean;
  readonly onToggle?: () => void;
}) {
  const t = useMessages().signupGuide;
  return (
    <section
      aria-labelledby="next-run"
      className="rounded-control border border-canvas-muted/25 bg-canvas-raised p-3"
    >
      <h3 id="next-run" className="text-caption text-canvas-muted">
        {t.nextRun}
      </h3>
      <p className="mt-1 text-body-sm font-semibold">{t.runWhen}</p>
      <p className="text-caption text-canvas-muted">{t.runWhere}</p>
      <p className="text-caption text-canvas-muted">{t.runCourse}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-caption text-canvas-muted">
          <span aria-hidden="true" className="flex -space-x-1.5">
            {["bg-canvas-success", "bg-canvas-warning", "bg-canvas-bank"].map((tone) => (
              <span
                key={tone}
                className={`size-5 rounded-full ring-2 ring-canvas-raised ${tone}`}
              />
            ))}
          </span>
          {t.attendees(going ? 15 : 14)}
        </span>
        {onToggle && (
          <button
            type="button"
            aria-pressed={going}
            onClick={onToggle}
            className="min-h-9 rounded-control bg-canvas-ink px-3 text-caption font-semibold text-canvas-raised hover:bg-canvas-ink/85 aria-pressed:border aria-pressed:border-canvas-success aria-pressed:bg-canvas-raised aria-pressed:text-canvas-success"
          >
            {going ? t.going : t.rsvp}
          </button>
        )}
      </div>
    </section>
  );
}

/** After signing up or logging in: a welcome, and the next run to sign up for. */
export function Welcome({
  email,
  back,
  marketing,
  onDone,
}: {
  readonly email: string;
  readonly back: boolean;
  readonly marketing: boolean;
  readonly onDone: () => void;
}) {
  const t = useMessages().signupGuide;
  const [going, setGoing] = useState(false);
  const [left, startCooldown] = useCooldown();
  const [resent, setResent] = useState(false);
  const [verified, setVerified] = useState(back);
  const [blocked, setBlocked] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="flex w-full max-w-md flex-col rounded-surface bg-canvas-raised p-6 text-canvas-ink scheme-light md:p-8">
      <p className="text-caption font-medium text-canvas-success">{t.brand}</p>
      <h2 ref={heading} tabIndex={-1} className="mt-1 text-title font-semibold outline-none">
        {back ? t.welcomeBack : t.welcome}
      </h2>
      <p className="mt-1 text-body-sm text-canvas-muted">
        {back ? t.welcomeBackBody : t.welcomeBody(email)}
      </p>
      {!back && !verified && (
        <>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 text-caption text-canvas-muted">
            {t.noMail}
            <button
              type="button"
              disabled={left > 0}
              onClick={() => {
                setResent(true);
                startCooldown();
              }}
              className="min-h-9 font-medium text-canvas-ink underline underline-offset-2 disabled:text-canvas-muted disabled:no-underline"
            >
              {left > 0 ? t.resendIn(left) : t.resend}
            </button>
          </div>
          <p role="status" className="text-caption text-canvas-success empty:hidden">
            {resent ? t.resent(email) : ""}
          </p>
        </>
      )}
      {!back && (
        <p className="mt-1 text-caption text-canvas-muted">
          {marketing ? t.marketingOn : t.marketingOff}
        </p>
      )}
      {!back && (
        <p role="status" className="mt-1 text-caption font-medium text-canvas-success empty:hidden">
          {verified ? t.verified : ""}
        </p>
      )}
      {!back && !verified && (
        <section
          aria-labelledby="verify-inbox"
          className="mt-4 rounded-control border border-canvas-muted/25 bg-canvas p-3"
        >
          <h3 id="verify-inbox" className="text-caption text-canvas-muted">
            {t.inbox}
          </h3>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="min-w-0">
              <p className="text-caption text-canvas-muted">{t.brand}</p>
              <p className="text-body-sm font-medium">{t.verifySubject}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setVerified(true);
                setBlocked(false);
                requestAnimationFrame(() => heading.current?.focus());
              }}
              className="min-h-9 shrink-0 rounded-control bg-canvas-success px-3 text-caption font-semibold text-canvas-raised hover:bg-canvas-success/85"
            >
              {t.verifyButton}
            </button>
          </div>
        </section>
      )}
      <div className="mt-5">
        <NextRun
          going={going}
          onToggle={() => {
            if (!verified) {
              setBlocked(true);
              return;
            }
            setGoing(!going);
          }}
        />
      </div>
      <p
        role="status"
        className={`mt-2 min-h-5 text-caption ${blocked && !verified ? "text-canvas-danger" : "text-canvas-success"}`}
      >
        {blocked && !verified ? t.verifyFirst : going ? t.rsvpDone : ""}
      </p>
      <button
        type="button"
        onClick={onDone}
        className="mt-3 min-h-11 rounded-control border border-canvas-muted/50 px-4 text-body-sm font-medium hover:bg-canvas"
      >
        {t.startOver}
      </button>
    </div>
  );
}

/** The log-in screen the "already registered" error leads to, with the email filled in. */
export function LogIn({
  email,
  onBack,
  onLoggedIn,
  account,
}: {
  readonly email: string;
  readonly onBack: () => void;
  readonly onLoggedIn: () => void;
  readonly account: DemoAccount;
}) {
  const t = useMessages().signupGuide;
  const [password, setPassword] = useState("");
  const [missing, setMissing] = useState(false);
  const { tries } = account;
  const [wrong, setWrong] = useState(false);
  const [resetting, setResetting] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const forgot = useRef<HTMLButtonElement>(null);
  // Opened while still locked, the password field is off, so the reset link takes the focus.
  const [lockedOnOpen] = useState(() => tries >= MAX_TRIES);
  useEffect(() => (lockedOnOpen ? forgot.current : field.current)?.focus(), [lockedOnOpen]);
  if (resetting) {
    return (
      <ResetPassword
        email={email}
        cooldown={account.cooldown}
        onSent={account.startCooldown}
        onBack={() => {
          setResetting(false);
          requestAnimationFrame(() => forgot.current?.focus());
        }}
      />
    );
  }
  const input =
    "mt-1 h-11 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm focus:border-canvas-ink focus:outline-none aria-invalid:border-2 aria-invalid:border-canvas-danger disabled:bg-canvas";
  const locked = tries >= MAX_TRIES;
  const error = locked
    ? t.loginLocked
    : missing && !password
      ? t.loginMissing
      : wrong && !password
        ? t.loginWrong(MAX_TRIES - tries)
        : "";
  return (
    <form
      aria-labelledby="login-heading"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (locked) return;
        if (!password) {
          setMissing(true);
          setWrong(false);
          field.current?.focus();
          return;
        }
        if (password !== ACCOUNT_PASSWORD) {
          account.miss();
          setWrong(true);
          setMissing(false);
          setPassword("");
          if (tries + 1 >= MAX_TRIES) requestAnimationFrame(() => forgot.current?.focus());
          else field.current?.focus();
          return;
        }
        // A right password wipes the wrong ones before it.
        account.clear();
        onLoggedIn();
      }}
      className="w-full max-w-md rounded-surface bg-canvas-raised p-6 text-canvas-ink scheme-light md:p-8"
    >
      <p className="text-caption font-medium text-canvas-success">{t.brand}</p>
      <h2 id="login-heading" className="mt-1 text-title font-medium">
        {t.loginTitle}
      </h2>
      <label className="mt-4 block text-body-sm font-medium">
        {t.email}
        <input type="email" value={email} readOnly className={`${input} bg-canvas`} />
      </label>
      <label className="mt-3 block text-body-sm font-medium">
        {t.password}
        <input
          ref={field}
          type="password"
          autoComplete="current-password"
          value={password}
          disabled={locked}
          aria-invalid={Boolean(error)}
          aria-describedby="login-error"
          onChange={(event) => setPassword(event.target.value)}
          className={input}
        />
      </label>
      <p
        id="login-error"
        aria-live="polite"
        className="mt-1 min-h-5 text-caption font-medium text-canvas-danger"
      >
        {error}
      </p>
      <button
        ref={forgot}
        type="button"
        onClick={() => setResetting(true)}
        className="-mt-1 mb-1 min-h-9 text-caption text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
      >
        {t.forgot}
      </button>
      <button
        type="submit"
        disabled={locked}
        className="mt-2 h-12 w-full rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85 disabled:bg-canvas-muted/40"
      >
        {t.loginButton}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 text-caption underline underline-offset-2"
      >
        {t.backToSignup}
      </button>
    </form>
  );
}

/** Asks for the reset link to go to an email; once it has gone, it can be sent again after a wait. */
function ResetPassword({
  email: given,
  cooldown: left,
  onSent,
  onBack,
}: {
  readonly email: string;
  /** Seconds until another mail can go, kept outside so leaving the screen does not end it. */
  readonly cooldown: number;
  readonly onSent: () => void;
  readonly onBack: () => void;
}) {
  const t = useMessages().signupGuide;
  const [email, setEmail] = useState(given);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const input =
    "mt-1 h-11 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm focus:border-canvas-ink focus:outline-none aria-invalid:border-2 aria-invalid:border-canvas-danger";
  return (
    <form
      aria-labelledby="reset-heading"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (emailProblem(email, false)) {
          setInvalid(true);
          field.current?.focus();
          return;
        }
        setSentTo(email);
        onSent();
      }}
      className="w-full max-w-md rounded-surface bg-canvas-raised p-6 text-canvas-ink scheme-light md:p-8"
    >
      <p className="text-caption font-medium text-canvas-success">{t.brand}</p>
      <h2
        id="reset-heading"
        ref={heading}
        tabIndex={-1}
        className="mt-1 text-title font-medium outline-none"
      >
        {t.resetTitle}
      </h2>
      <p className="mt-1 text-body-sm text-canvas-muted">{t.resetBody}</p>
      <label className="mt-4 block text-body-sm font-medium">
        {t.email}
        <input
          ref={field}
          type="email"
          autoComplete="email"
          value={email}
          aria-invalid={invalid ? true : undefined}
          aria-describedby="reset-note"
          onChange={(event) => {
            setEmail(event.target.value.trim());
            setInvalid(false);
          }}
          className={input}
        />
      </label>
      <p
        id="reset-note"
        role="status"
        className={`mt-1 min-h-10 text-caption ${invalid ? "font-medium text-canvas-danger" : "text-canvas-success"}`}
      >
        {invalid ? t.errors.emailFormat : sentTo ? t.resetSent(sentTo) : ""}
      </p>
      <button
        type="submit"
        disabled={left > 0}
        className="h-12 w-full rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85 disabled:bg-canvas-muted/40 disabled:text-canvas-ink"
      >
        {left > 0 ? t.resendIn(left) : sentTo ? t.resetAgain : t.resetSend}
      </button>
      <button
        type="button"
        onClick={onBack}
        className="mt-3 text-caption underline underline-offset-2"
      >
        {t.backToLogin}
      </button>
    </form>
  );
}
