import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";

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
  onDone,
}: {
  readonly email: string;
  readonly back: boolean;
  readonly onDone: () => void;
}) {
  const t = useMessages().signupGuide;
  const [going, setGoing] = useState(false);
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
      <div className="mt-5">
        <NextRun going={going} onToggle={() => setGoing(!going)} />
      </div>
      <p role="status" className="mt-2 min-h-5 text-caption text-canvas-success">
        {going ? t.rsvpDone : ""}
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
}: {
  readonly email: string;
  readonly onBack: () => void;
  readonly onLoggedIn: () => void;
}) {
  const t = useMessages().signupGuide;
  const [password, setPassword] = useState("");
  const [missing, setMissing] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => field.current?.focus(), []);
  const input =
    "mt-1 h-11 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm focus:border-canvas-ink focus:outline-none aria-invalid:border-2 aria-invalid:border-canvas-danger";
  return (
    <form
      aria-labelledby="login-heading"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (!password) {
          setMissing(true);
          field.current?.focus();
          return;
        }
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
          aria-invalid={missing && !password}
          aria-describedby="login-error"
          onChange={(event) => setPassword(event.target.value)}
          className={input}
        />
      </label>
      <p id="login-error" className="mt-1 min-h-5 text-caption font-medium text-canvas-danger">
        {missing && !password ? t.loginMissing : ""}
      </p>
      <button
        type="submit"
        className="mt-2 h-12 w-full rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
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
