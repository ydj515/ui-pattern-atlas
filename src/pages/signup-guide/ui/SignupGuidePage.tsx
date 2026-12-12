import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { guideNotes, recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  CheckboxCondition,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

import { LogIn, NextRun, Welcome, useDemoAccount } from "@/pages/signup-guide/ui/ClubScreens";
import {
  confirmProblem,
  emailProblem,
  passwordChecks,
  passwordProblem,
  REQUIRED_TERMS,
  suggestEmail,
  TERMS,
  type Field,
  type Rule,
  type Term,
} from "@/pages/signup-guide/model/signup";

type Method = (typeof GUIDE_RULES.signupGuide.methods)[number];
const METHODS = GUIDE_RULES.signupGuide.methods;
const RULES: readonly Rule[] = ["simple", "strict"];
const FIELDS: readonly Field[] = ["email", "password", "confirm", "terms"];

// Catalog entries for what the demo uses: the sign-up form, checking fields, the summary of
// errors, the password field and its rules, the terms checkbox and the notices.
const relatedSlugs = GUIDE_RULES.signupGuide.related;

const NONE: Record<Field, boolean> = {
  email: false,
  password: false,
  confirm: false,
  terms: false,
};
const NO_TERMS: Record<Term, boolean> = {
  age: false,
  service: false,
  privacy: false,
  marketing: false,
};
const UNREAD: Record<Field, string | null> = {
  email: null,
  password: null,
  confirm: null,
  terms: null,
};

export function SignupGuidePage() {
  const t = useMessages().signupGuide;
  const [rule, setRule] = useState<Rule>("simple");
  const [taken, setTaken] = useState(false);
  const [reader, setReader] = useState(false);
  const [method, setMethod] = useState<Method>("blur");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  // Each term's box, and which term's text is open under it.
  const [terms, setTerms] = useState(NO_TERMS);
  const [openTerm, setOpenTerm] = useState<Term | null>(null);
  // The terms one by one fold under "agree to all", as on a phone sign-up.
  const [termsOpen, setTermsOpen] = useState(false);
  const account = useDemoAccount();
  const agreed = REQUIRED_TERMS.every((term) => terms[term]);
  const allAgreed = TERMS.every((term) => terms[term]);
  const someAgreed = TERMS.some((term) => terms[term]);
  const [showPassword, setShowPassword] = useState(false);
  // Signing up leads to the welcome; an email already registered leads to logging in.
  const [screen, setScreen] = useState<"form" | "welcome" | "login" | "back">("form");
  const [touched, setTouched] = useState<Record<Field, boolean>>(NONE);
  const [submitted, setSubmitted] = useState(false);
  const [readout, setReadout] = useState<readonly string[]>([]);
  // Bumped on each failed sign-up so the summary takes the focus once it is drawn.
  const [summaryFocus, setSummaryFocus] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const announced = useRef<Record<Field, string | null>>(UNREAD);
  const allBox = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (allBox.current) allBox.current.indeterminate = someAgreed && !allAgreed;
  }, [someAgreed, allAgreed]);

  const emailIssue = emailProblem(email, taken);
  const confirmIssue = confirmProblem(password, confirm);
  const suggestion = suggestEmail(email);
  const problems: Record<Field, string | null> = {
    email: emailIssue && t.errors[emailIssue],
    password: describePassword(),
    confirm: confirmIssue && t.errors[confirmIssue],
    terms: agreed ? null : t.errors.terms,
  };
  const filled: Record<Field, boolean> = {
    email: email !== "",
    password: password !== "",
    confirm: confirm !== "",
    terms: false,
  };
  /** Whether a field's problem shows yet, which is what the method decides. */
  const shows = (field: Field) =>
    submitted ||
    (field !== "terms" &&
      (method === "typing" ? filled[field] : method === "blur" && touched[field]));
  const visible = Object.fromEntries(
    FIELDS.map((field) => [field, shows(field) ? problems[field] : null]),
  ) as Record<Field, string | null>;
  const errors = FIELDS.filter((field) => problems[field]);
  // A missing required term opens the list on submit; the disclosure closes it again.
  const listOpen = termsOpen;

  function describePassword() {
    const problem = passwordProblem(password, rule);
    if (problem !== "passwordMissing") return problem && t.errors[problem];
    const missing = passwordChecks(password)
      .filter((check) => !check.met)
      .map((check) => t.checks[check.key]);
    return t.errors.passwordMissing(missing.join(", "));
  }

  useEffect(() => {
    if (summaryFocus > 0) summary.current?.focus();
  }, [summaryFocus]);

  // Field errors are live regions: a screen reader reads each new one as it appears.
  const emailShown = visible.email;
  const passwordShown = visible.password;
  const confirmShown = visible.confirm;
  const termsShown = visible.terms;
  useEffect(() => {
    const now = {
      email: emailShown,
      password: passwordShown,
      confirm: confirmShown,
      terms: termsShown,
    };
    const spoken = FIELDS.map((field) => now[field]).filter(
      (text, index): text is string => !!text && text !== announced.current[FIELDS[index]!],
    );
    announced.current = now;
    if (reader && method !== "submit" && spoken.length) {
      setReadout((current) => [...current, ...spoken]);
    }
  }, [emailShown, passwordShown, confirmShown, termsShown, reader, method]);

  /** Conditions and methods start the checking over; what was typed stays. */
  function restart() {
    setTouched(NONE);
    setSubmitted(false);
    setReadout([]);
    announced.current = UNREAD;
  }

  function submit() {
    setSubmitted(true);
    // A missing required term opens the list, so people see which one is left.
    if (problems.terms) setTermsOpen(true);
    if (errors.length === 0) {
      setScreen("welcome");
      return;
    }
    if (method === "submit") {
      if (reader) {
        setReadout((current) => [
          ...current,
          `${t.summaryTitle(errors.length)}. ${errors.map((field) => problems[field]).join(" ")}`,
        ]);
      }
      setSummaryFocus((current) => current + 1);
      return;
    }
    focusField(errors[0]!);
  }

  function focusField(field: Field) {
    form.current?.querySelector<HTMLInputElement>(`[name="${field}"]`)?.focus();
  }

  function reset() {
    setRule("simple");
    setTaken(false);
    setReader(false);
    setMethod("blur");
    setEmail("");
    setPassword("");
    setConfirm("");
    setTerms(NO_TERMS);
    setOpenTerm(null);
    setTermsOpen(false);
    setShowPassword(false);
    setScreen("form");
    account.clear();
    restart();
  }

  /** Back to an empty form, as if someone else were signing up. */
  function startOver() {
    setEmail("");
    setPassword("");
    setConfirm("");
    setTerms(NO_TERMS);
    setOpenTerm(null);
    setTermsOpen(false);
    setShowPassword(false);
    setScreen("form");
    restart();
  }
  const input =
    "mt-1 h-11 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm focus:border-canvas-ink focus:outline-none aria-invalid:border-2 aria-invalid:border-canvas-danger";

  const facts = { rule, taken, reader };
  const recommendation = recommend(GUIDE_RULES.signupGuide, facts);
  const notes = guideNotes(GUIDE_RULES.signupGuide, facts).map((note) => t[note]);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            t.summary[rule],
            taken ? t.summary.taken : t.summary.free,
            reader ? t.summary.reader : t.summary.sighted,
          ]}
        >
          <SegmentedCondition
            label={t.rules}
            options={RULES.map((value) => ({ value, label: t.ruleOptions[value] }))}
            value={rule}
            onChange={(value) => {
              setRule(value);
              restart();
            }}
          />
          <CheckboxCondition
            label={t.taken}
            checked={taken}
            onChange={(checked) => {
              setTaken(checked);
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
          name="signup-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          {(screen === "welcome" || screen === "back") && (
            <Welcome
              email={email}
              back={screen === "back"}
              marketing={terms.marketing}
              onDone={startOver}
            />
          )}
          {screen === "login" && (
            <LogIn
              email={email}
              account={account}
              onBack={() => {
                setScreen("form");
                // Back where log-in was chosen, or at the email when that button is gone.
                requestAnimationFrame(() =>
                  (
                    document.getElementById("signup-login") ??
                    form.current?.querySelector<HTMLInputElement>('[name="email"]')
                  )?.focus(),
                );
              }}
              onLoggedIn={() => setScreen("back")}
            />
          )}
          <div
            hidden={screen !== "form"}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink ring-1 ring-canvas-muted/15 scheme-light md:grid-cols-[2fr_3fr] md:grid-rows-[auto_1fr]"
          >
            <div className="bg-canvas p-4 md:p-6 md:pb-0">
              <div className="max-md:hidden">
                <RouteMark />
              </div>
              <p className="text-title font-semibold md:mt-3">{t.brand}</p>
              <p className="mt-1 text-body-sm text-canvas-muted max-md:hidden">{t.pitch}</p>
              <p className="mt-1 text-caption text-canvas-muted max-md:hidden">{t.members}</p>
              <div className="mt-4 hidden md:block">
                <NextRun />
              </div>
            </div>
            <form
              ref={form}
              aria-labelledby="signup-heading"
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
              className="p-4 md:col-start-2 md:row-span-2 md:row-start-1 md:p-6 lg:p-8"
            >
              <h2 id="signup-heading" className="text-title font-medium">
                {t.heading}
              </h2>
              <div className="mt-3 empty:hidden">
                {method === "submit" && submitted && errors.length > 0 && (
                  <div
                    ref={summary}
                    tabIndex={-1}
                    role="group"
                    aria-labelledby="signup-summary"
                    className="rounded-control border-2 border-canvas-danger px-3 py-2 focus:outline-none"
                  >
                    <p
                      id="signup-summary"
                      className="text-body-sm font-semibold text-canvas-danger"
                    >
                      {t.summaryTitle(errors.length)}
                    </p>
                    <ul className="mt-0.5 grid text-caption">
                      {errors.map((field) => (
                        <li key={field}>
                          <button
                            type="button"
                            onClick={() => focusField(field)}
                            className="text-left underline underline-offset-2"
                          >
                            {problems[field]}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
              <label className="mt-4 block text-body-sm font-medium">
                {t.email}
                <input
                  name="email"
                  type="email"
                  autoComplete="off"
                  value={email}
                  aria-invalid={!!visible.email}
                  aria-describedby="signup-email-error"
                  onChange={(event) => setEmail(event.target.value.trim())}
                  onBlur={() => setTouched((current) => ({ ...current, email: true }))}
                  className={input}
                />
              </label>
              <p
                id="signup-email-error"
                aria-live={method === "submit" ? undefined : "polite"}
                className="mt-1 flex min-h-5 flex-wrap gap-x-2 text-caption font-medium text-canvas-danger"
              >
                {visible.email}
                {visible.email === t.errors.emailTaken && (
                  <button
                    id="signup-login"
                    type="button"
                    onClick={() => setScreen("login")}
                    className="text-canvas-ink underline underline-offset-2"
                  >
                    {t.login}
                  </button>
                )}
              </p>
              {suggestion && !visible.email && (
                <p className="-mt-4 flex min-h-5 flex-wrap items-center gap-x-2 text-caption">
                  {t.didYouMean(suggestion)}
                  <button
                    type="button"
                    onClick={() => setEmail(suggestion)}
                    className="font-medium underline underline-offset-2"
                  >
                    {t.fixEmail}
                  </button>
                </p>
              )}
              <label htmlFor="signup-password" className="mt-2 block text-body-sm font-medium">
                {t.password}
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  aria-invalid={!!visible.password}
                  aria-describedby="signup-password-hint signup-password-error"
                  onChange={(event) => setPassword(event.target.value)}
                  onBlur={() => setTouched((current) => ({ ...current, password: true }))}
                  className={`${input} pr-12`}
                />
                <button
                  type="button"
                  aria-pressed={showPassword}
                  aria-label={t.showPassword}
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1 right-0.5 grid size-11 place-items-center rounded-control text-canvas-muted hover:text-canvas-ink"
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
              <div id="signup-password-hint" className="mt-1 text-caption text-canvas-muted">
                {rule === "strict" && method === "typing" ? (
                  <ul className="flex flex-wrap gap-x-3">
                    <li>{t.hint.simple}</li>
                    {passwordChecks(password).map((check) => (
                      <li
                        key={check.key}
                        className={check.met ? "font-medium text-canvas-success" : ""}
                      >
                        <span aria-hidden="true">{check.met ? "✓ " : "· "}</span>
                        {t.checks[check.key]}{" "}
                        <span className="sr-only">{check.met ? t.met : t.unmet}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  t.hint[rule]
                )}
              </div>
              <p
                id="signup-password-error"
                aria-live={method === "submit" ? undefined : "polite"}
                className="mt-0.5 min-h-5 text-caption font-medium text-canvas-danger"
              >
                {visible.password}
              </p>
              <label className="mt-2 block text-body-sm font-medium">
                {t.confirm}
                <input
                  name="confirm"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={confirm}
                  aria-invalid={!!visible.confirm}
                  aria-describedby="signup-confirm-error"
                  onChange={(event) => setConfirm(event.target.value)}
                  onBlur={() => setTouched((current) => ({ ...current, confirm: true }))}
                  className={input}
                />
              </label>
              <p
                id="signup-confirm-error"
                aria-live={method === "submit" ? undefined : "polite"}
                className="mt-1 min-h-5 text-caption font-medium text-canvas-danger"
              >
                {visible.confirm}
              </p>
              <fieldset
                aria-describedby="signup-terms-error"
                className={`mt-1 rounded-control border px-3 py-1 ${visible.terms ? "border-canvas-danger" : "border-canvas-muted/30"}`}
              >
                <legend className="sr-only">{t.termsLegend}</legend>
                <div className="flex items-center gap-2">
                  <label className="flex min-h-9 flex-1 cursor-pointer items-center gap-2 text-body-sm font-semibold">
                    <input
                      ref={allBox}
                      name="terms"
                      type="checkbox"
                      checked={allAgreed}
                      aria-invalid={!!visible.terms}
                      onChange={(event) =>
                        setTerms(
                          Object.fromEntries(
                            TERMS.map((term) => [term, event.target.checked]),
                          ) as Record<Term, boolean>,
                        )
                      }
                      className="size-4 shrink-0 accent-canvas-ink"
                    />
                    {t.termsAll}{" "}
                    <span className="text-caption font-normal text-canvas-muted">
                      {t.termsAllNote}
                    </span>
                  </label>
                  <button
                    type="button"
                    aria-expanded={listOpen}
                    aria-controls="signup-terms-list"
                    aria-label={t.termsEach}
                    onClick={() => setTermsOpen(!listOpen)}
                    className="-mr-2 grid size-9 shrink-0 place-items-center rounded-control text-canvas-muted hover:text-canvas-ink"
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className={`size-4 transition-transform ${listOpen ? "rotate-180" : ""}`}
                    >
                      <path
                        d="m5 7.5 5 5 5-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                      />
                    </svg>
                  </button>
                </div>
                <ul
                  id="signup-terms-list"
                  hidden={!listOpen}
                  className="border-t border-canvas-muted/20"
                >
                  {TERMS.map((term) => (
                    <li key={term}>
                      <div className="flex min-h-8 items-center gap-2 text-caption">
                        <label className="flex flex-1 cursor-pointer items-center gap-2">
                          <input
                            type="checkbox"
                            checked={terms[term]}
                            onChange={(event) =>
                              setTerms((current) => ({ ...current, [term]: event.target.checked }))
                            }
                            className="size-4 shrink-0 accent-canvas-ink"
                          />
                          {t.termItems[term]}
                        </label>
                        <button
                          type="button"
                          aria-expanded={openTerm === term}
                          aria-controls={`signup-term-${term}`}
                          aria-label={t.viewTerm(t.termItems[term])}
                          onClick={() => setOpenTerm(openTerm === term ? null : term)}
                          className="min-h-8 shrink-0 px-1 text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
                        >
                          {openTerm === term ? t.hideTerm : t.showTerm}
                        </button>
                      </div>
                      <p
                        id={`signup-term-${term}`}
                        hidden={openTerm !== term}
                        className="mb-2 rounded-control bg-canvas px-3 py-2 text-caption text-canvas-muted"
                      >
                        {t.termBodies[term]}
                      </p>
                    </li>
                  ))}
                </ul>
              </fieldset>
              <p
                id="signup-terms-error"
                aria-live={method === "submit" ? undefined : "polite"}
                className="min-h-5 text-caption font-medium text-canvas-danger"
              >
                {visible.terms}
              </p>
              <button
                type="submit"
                className="mt-2 h-12 w-full rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
              >
                {t.join}
              </button>
            </form>
            {/* Under the form on phones, under the club on wider screens. */}
            <div className="flex items-end bg-canvas p-4 md:p-6">
              {reader && (
                <div className="w-full rounded-control bg-canvas-raised p-3">
                  <p className="flex justify-between gap-2 text-caption font-medium">
                    {t.readerLog}
                    <span className="text-canvas-muted tabular-nums">
                      {t.readerCount(readout.length)}
                    </span>
                  </p>
                  <ol
                    aria-label={t.readerLog}
                    className="mt-2 grid h-24 content-start gap-1 overflow-y-auto text-caption text-canvas-muted md:h-36"
                  >
                    {readout.length === 0 ? (
                      <li>{t.readerEmpty}</li>
                    ) : (
                      readout.slice(-6).map((line, index) => (
                        <li key={readout.length - 6 + index}>
                          <span aria-hidden="true">“</span>
                          {line}
                          <span aria-hidden="true">”</span>
                        </li>
                      ))
                    )}
                  </ol>
                </div>
              )}
            </div>
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
        note={notes.join(" ") || undefined}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** The club's mark: a running route along a river bend. */
function RouteMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 64 40" className="h-10 w-16">
      <path
        d="M2 30c10-14 18-14 26-6s16 8 22-4 10-12 12-10"
        fill="none"
        className="stroke-canvas-muted/50"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M2 30c10-14 18-14 26-6s16 8 22-4 10-12 12-10"
        fill="none"
        className="stroke-canvas-ink"
        strokeWidth="1.5"
        strokeDasharray="3 3"
        strokeLinecap="round"
      />
      <circle cx="62" cy="10" r="3" className="fill-canvas-ink" />
    </svg>
  );
}

function EyeIcon({ open }: { readonly open: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
      <path
        d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <circle cx="10" cy="10" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {!open && <path d="m3.5 16.5 13-13" stroke="currentColor" strokeWidth="1.5" />}
    </svg>
  );
}
