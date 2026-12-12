import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { guideNotes, recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useId, useRef, useState, type RefObject } from "react";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { formatKoreanAmount } from "@/shared/ui/patterns/transfer-amount/AmountInput";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

type Method = (typeof GUIDE_RULES.transferGuide.methods)[number];
const METHODS = GUIDE_RULES.transferGuide.methods;

type Request = "dues" | "dinner" | "rent";
const REQUESTS: readonly Request[] = ["dues", "dinner", "rent"];

/** What each request asks for, in won. */
export const ASKED: Record<Request, number> = { dues: 30_000, dinner: 23_500, rent: 550_000 };
export const BALANCE = 1_284_000;
const PRESETS = [10_000, 20_000, 30_000, 50_000, 100_000];
const ADDS = [10_000, 50_000, 100_000, 500_000];
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0"] as const;
/** Nine digits is more than any balance here. */
const MAX_DIGITS = 9;
/** How much the account can send in a day, as a new account's limit at a Korean bank. */
export const DAILY_LIMIT = 1_000_000;
/** Digits in the PIN that approves a transfer. */
const PIN_LENGTH = 6;
/** The longest note a bank shows the person who gets the money. */
const MEMO_MAX = 10;

interface Sent {
  readonly amount: number;
  readonly memo: string;
}

// Catalog entries for what the demo uses: the amount field and its buttons, the keypad, the
// amount read back in words and the notices.
const relatedSlugs = GUIDE_RULES.transferGuide.related;

export function TransferGuidePage() {
  const t = useMessages().transferGuide;
  const locale = useLocale();
  const [request, setRequest] = useState<Request>("dues");
  const [method, setMethod] = useState<Method>("preset");
  const [amount, setAmount] = useState(0);
  const [taps, setTaps] = useState(0);
  const [balance, setBalance] = useState(BALANCE);
  // What has gone to Jiho in this chat, whether the check before sending is open, and the
  // transfer the done screen shows.
  const [history, setHistory] = useState<readonly Sent[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState<Sent | null>(null);
  const sendButton = useRef<HTMLButtonElement>(null);
  const payScreen = useRef<HTMLElement>(null);
  const thread = useRef<HTMLOListElement>(null);
  // A new transfer shows at the bottom of the chat, as a messenger scrolls to it.
  useEffect(() => {
    if (thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [history]);

  function change(next: number) {
    setAmount(next);
    setTaps((current) => current + 1);
  }

  function press(key: (typeof KEYS)[number]) {
    const digits = amount === 0 ? key.replace(/^0+/, "") : `${amount}${key}`;
    change(Number(digits.slice(0, MAX_DIGITS)) || 0);
  }

  function closeConfirm() {
    setConfirming(false);
    requestAnimationFrame(() => sendButton.current?.focus());
  }

  function transfer(memo: string) {
    const sent = { amount, memo };
    setBalance((current) => current - amount);
    setHistory((current) => [...current, sent]);
    setConfirming(false);
    setDone(sent);
  }

  /** Back to an empty amount after a transfer, with the balance it left. */
  function finish() {
    setDone(null);
    setAmount(0);
    setTaps(0);
    // The send button is off with no amount, so the focus goes to the first amount control.
    requestAnimationFrame(() =>
      payScreen.current?.querySelector<HTMLButtonElement>("[role=group] button:enabled")?.focus(),
    );
  }

  function restart() {
    setAmount(0);
    setTaps(0);
    setBalance(BALANCE);
    setHistory([]);
    setConfirming(false);
    setDone(null);
  }

  function reset() {
    setRequest("dues");
    setMethod("preset");
    restart();
  }

  // Korean pages read the amount the way it is said; English pages in short form.
  const read =
    locale === "ko"
      ? formatKoreanAmount(amount)
      : new Intl.NumberFormat("en-US", { notation: "compact" }).format(amount);
  const over = amount > balance;
  const limitLeft = DAILY_LIMIT - history.reduce((sum, item) => sum + item.amount, 0);
  const overLimit = !over && amount > limitLeft;
  const key =
    "grid min-h-11 place-items-center rounded-control text-title md:min-h-12 font-medium tabular-nums hover:bg-canvas active:bg-canvas";
  const chip =
    "min-h-10 rounded-control bg-canvas text-body-sm font-medium tabular-nums hover:bg-canvas-muted/20 aria-pressed:bg-canvas-bank aria-pressed:text-canvas-raised";

  const facts = { request };
  const recommendation = recommend(GUIDE_RULES.transferGuide, facts);
  const notes = guideNotes(GUIDE_RULES.transferGuide, facts).map((note) => t[note]);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions legend={t.conditions} summary={[t.summary[request]]}>
          <SegmentedCondition
            label={t.amount}
            options={REQUESTS.map((value) => ({ value, label: t.amountOptions[value] }))}
            value={request}
            onChange={(value) => {
              setRequest(value);
              restart();
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="transfer-method"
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
              aria-label={t.chat}
              className="flex shrink-0 flex-col overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:h-[36rem] md:w-72"
            >
              <header className="hidden min-h-11 items-center gap-2 px-3 md:flex">
                <BackIcon />
                <p className="text-body-sm font-semibold">{t.sender}</p>
              </header>
              <ol
                ref={thread}
                className="flex flex-1 flex-col gap-3 overflow-y-auto bg-canvas px-3 py-4 max-md:max-h-72"
              >
                <li className="mt-auto flex justify-end">
                  <p className="max-w-[85%] rounded-control rounded-br-none bg-canvas-ink px-3 py-2 text-body-sm text-canvas-raised">
                    {t.asks[request]}
                  </p>
                </li>
                <li className="flex items-start gap-2">
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-canvas-muted/30 text-caption font-semibold"
                  >
                    {t.sender.slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-caption text-canvas-muted">{t.sender}</p>
                    <p className="mt-0.5 rounded-control rounded-tl-none bg-canvas-raised px-3 py-2 text-body-sm">
                      {t.requests[request]}
                    </p>
                    <p className="mt-1 text-caption text-canvas-muted">{t.time}</p>
                  </div>
                </li>
                {history.map((item, index) => (
                  <li key={index} className="flex justify-end">
                    <div className="w-40 overflow-hidden rounded-control rounded-br-none bg-canvas-raised text-body-sm">
                      <p className="bg-canvas-bank px-3 py-1.5 text-caption font-medium text-canvas-raised">
                        {t.sendMoney}
                      </p>
                      <p className="px-3 pt-2 font-semibold tabular-nums">{t.money(item.amount)}</p>
                      <p className="px-3 pb-2 text-caption text-canvas-muted">{t.chatSent}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div aria-hidden="true" className="flex items-center gap-2 px-3 py-2">
                <span className="grid h-8 shrink-0 place-items-center rounded-full bg-canvas-bank px-3 text-caption font-medium text-canvas-raised">
                  {t.sendMoney}
                </span>
                <span className="flex h-8 flex-1 items-center rounded-full bg-canvas px-3 text-body-sm text-canvas-muted">
                  {t.composer}
                </span>
              </div>
            </section>
            <section
              ref={payScreen}
              aria-label={t.payScreen}
              className={`relative flex flex-col overflow-hidden rounded-surface bg-canvas-raised px-5 pb-5 text-canvas-ink scheme-light md:h-[36rem] md:w-80 ${confirming ? "max-md:min-h-116" : ""}`}
            >
              {done ? (
                <Done sent={done} balance={balance} onFinish={finish} />
              ) : (
                <>
                  <header inert={confirming} className="flex min-h-11 items-center">
                    <BackIcon />
                  </header>
                  <div inert={confirming} className="contents">
                    <p className="text-title font-semibold">{t.to}</p>
                    <p className="text-caption text-canvas-muted">{t.account}</p>
                    <span id="transfer-amount-label" className="sr-only">
                      {t.amountLabel}
                    </span>
                    <output
                      aria-labelledby="transfer-amount-label"
                      aria-describedby="transfer-amount-read"
                      className={`mt-4 block text-display md:mt-6 font-semibold tabular-nums ${over ? "text-canvas-danger" : amount === 0 ? "text-canvas-muted/60" : ""}`}
                    >
                      {amount === 0 ? t.ask : t.money(amount)}
                    </output>
                    <p
                      id="transfer-amount-read"
                      aria-live="polite"
                      className="mt-1 min-h-5 text-caption"
                    >
                      {over ? (
                        <span className="font-medium text-canvas-danger">{t.over}</span>
                      ) : overLimit ? (
                        <span className="font-medium text-canvas-danger">
                          {t.overLimit(t.money(limitLeft))}
                        </span>
                      ) : amount > 0 ? (
                        <span className="text-canvas-muted">{read}</span>
                      ) : null}
                    </p>
                    <p className="mt-3 self-start rounded-full bg-canvas px-3 py-1 text-caption text-canvas-muted tabular-nums">
                      {t.balance(t.money(balance))}
                    </p>
                    <div className="mt-auto pt-4">
                      {method === "preset" && (
                        <div
                          role="group"
                          aria-label={t.presets}
                          className="grid grid-cols-5 gap-1.5"
                        >
                          {PRESETS.map((value) => (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={amount === value}
                              aria-label={t.money(value)}
                              onClick={() => change(value)}
                              className={chip}
                            >
                              {t.short(value)}
                            </button>
                          ))}
                        </div>
                      )}
                      {method === "add" && (
                        <div role="group" aria-label={t.adds} className="grid grid-cols-5 gap-1.5">
                          {ADDS.map((value) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => change(amount + value)}
                              className={chip}
                            >
                              +{t.short(value)}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => change(0)}
                            className="min-h-10 rounded-control text-body-sm text-canvas-muted hover:bg-canvas"
                          >
                            {t.clear}
                          </button>
                        </div>
                      )}
                      {method === "keypad" && (
                        <div role="group" aria-label={t.keypadLabel} className="grid grid-cols-3">
                          {KEYS.map((value) => (
                            <button
                              key={value}
                              type="button"
                              onClick={() => press(value)}
                              className={key}
                            >
                              {value}
                            </button>
                          ))}
                          <button
                            type="button"
                            aria-label={t.erase}
                            onClick={() => change(Math.floor(amount / 10))}
                            className={key}
                          >
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
                              <path
                                d="M9 6h10v12H9l-5-6 5-6Zm3.5 3.5 5 5m0-5-5 5"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                              />
                            </svg>
                          </button>
                        </div>
                      )}
                      <p className="mt-2 text-right text-caption text-canvas-muted tabular-nums">
                        {t.taps(taps)}
                      </p>
                      <button
                        ref={sendButton}
                        type="button"
                        onClick={() => setConfirming(true)}
                        disabled={amount === 0 || over || overLimit}
                        className="mt-2 min-h-12 w-full rounded-control bg-canvas-bank px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-bank/90 disabled:bg-canvas-bank/25"
                      >
                        {amount === 0 ? t.sendEmpty : t.send(t.money(amount))}
                      </button>
                    </div>
                  </div>
                  {confirming && (
                    <ConfirmSheet
                      amount={amount}
                      asked={ASKED[request]}
                      repeated={history.some((item) => item.amount === amount)}
                      limitLeft={limitLeft}
                      onCancel={closeConfirm}
                      onSend={transfer}
                    />
                  )}
                </>
              )}
            </section>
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

/** The check before money leaves: who gets it, from where, what they see, and any warning. */
function ConfirmSheet({
  amount,
  asked,
  repeated,
  limitLeft,
  onCancel,
  onSend,
}: {
  readonly amount: number;
  readonly asked: number;
  readonly repeated: boolean;
  readonly limitLeft: number;
  readonly onCancel: () => void;
  readonly onSend: (memo: string) => void;
}) {
  const t = useMessages().transferGuide;
  const [memo, setMemo] = useState(t.myName);
  // After the check, the transfer waits for the PIN.
  const [asking, setAsking] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const id = useId();
  useEffect(() => heading.current?.focus(), [asking]);
  if (asking) {
    return (
      <div className="absolute inset-0 z-20 flex flex-col overflow-y-auto bg-canvas-ink/30">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={`${id}-pin`}
          onKeyDown={(event) => {
            if (event.key === "Escape") onCancel();
            keepTabInside(event);
          }}
          className="mt-auto rounded-t-surface bg-canvas-raised px-5 pt-5 pb-5 shadow-overlay"
        >
          <PinPad
            headingId={`${id}-pin`}
            headingRef={heading}
            onDone={() => onSend(memo.trim() || t.myName)}
            onCancel={onCancel}
          />
        </div>
      </div>
    );
  }
  const row = "flex justify-between gap-3 py-1.5";
  return (
    <div className="absolute inset-0 z-20 flex flex-col overflow-y-auto bg-canvas-ink/30">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        onKeyDown={(event) => {
          if (event.key === "Escape") onCancel();
          keepTabInside(event);
        }}
        className="mt-auto rounded-t-surface bg-canvas-raised px-5 pt-5 pb-5 shadow-overlay"
      >
        <h3
          id={`${id}-title`}
          ref={heading}
          tabIndex={-1}
          className="text-body font-semibold outline-none"
        >
          {t.confirmTitle(t.money(amount))}
        </h3>
        {(amount !== asked || repeated) && (
          <div className="mt-2 grid gap-1 rounded-control bg-canvas px-3 py-2 text-caption font-medium text-canvas-warning">
            {amount !== asked && <p>{t.mismatch(t.money(asked))}</p>}
            {repeated && <p>{t.duplicate(t.money(amount))}</p>}
          </div>
        )}
        <dl className="mt-3 text-caption">
          <div className={row}>
            <dt className="text-canvas-muted">{t.toAccount}</dt>
            <dd className="text-right">{t.account}</dd>
          </div>
          <div className={row}>
            <dt className="text-canvas-muted">{t.fromAccount}</dt>
            <dd>{t.fromName}</dd>
          </div>
          <div className={row}>
            <dt className="text-canvas-muted">{t.fee}</dt>
            <dd>{t.free}</dd>
          </div>
          <div className={row}>
            <dt className="text-canvas-muted">{t.limitLabel}</dt>
            <dd className="tabular-nums">{t.money(limitLeft - amount)}</dd>
          </div>
        </dl>
        <label className="mt-1 grid gap-1 text-caption text-canvas-muted">
          <span className="flex justify-between">
            {t.memo}
            <span aria-hidden="true" className="tabular-nums">
              {t.memoCount(memo.length, MEMO_MAX)}
            </span>
          </span>
          <input
            value={memo}
            maxLength={MEMO_MAX}
            placeholder={t.myName}
            onChange={(event) => setMemo(event.target.value)}
            className="min-h-10 rounded-control border border-canvas-muted/40 px-3 text-body-sm text-canvas-ink"
          />
        </label>
        <div className="mt-4 grid grid-cols-[1fr_2fr] gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="min-h-12 rounded-control bg-canvas text-body-sm font-medium hover:bg-canvas-muted/20"
          >
            {t.cancel}
          </button>
          <button
            type="button"
            onClick={() => setAsking(true)}
            className="min-h-12 rounded-control bg-canvas-bank text-body-sm font-semibold text-canvas-raised hover:bg-canvas-bank/90"
          >
            {t.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}

/** The digits in a new order each time, as banking keypads mix them against onlookers. */
function shuffledDigits() {
  const digits = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  for (let index = digits.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [digits[index], digits[other]] = [digits[other]!, digits[index]!];
  }
  return digits;
}

/** The PIN that approves the transfer: six dots, a mixed keypad, delete and cancel. */
function PinPad({
  headingId,
  headingRef,
  onDone,
  onCancel,
}: {
  readonly headingId: string;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
  readonly onDone: () => void;
  readonly onCancel: () => void;
}) {
  const t = useMessages().transferGuide;
  const [digits] = useState(shuffledDigits);
  const [pin, setPin] = useState("");

  function press(digit: string) {
    const next = (pin + digit).slice(0, PIN_LENGTH);
    setPin(next);
    if (next.length === PIN_LENGTH) onDone();
  }

  const key =
    "grid min-h-12 place-items-center rounded-control text-title font-medium tabular-nums hover:bg-canvas active:bg-canvas";
  return (
    <>
      <h3
        id={headingId}
        ref={headingRef}
        tabIndex={-1}
        className="text-center text-body font-semibold outline-none"
      >
        {t.pinTitle}
      </h3>
      <p className="mt-1 text-center text-caption text-canvas-muted">{t.pinHint}</p>
      <p
        role="img"
        aria-label={t.pinEntered(pin.length, PIN_LENGTH)}
        className="mt-4 flex justify-center gap-3"
      >
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
          <span
            key={index}
            className={`size-3 rounded-full ${index < pin.length ? "bg-canvas-bank" : "bg-canvas-muted/25"}`}
          />
        ))}
      </p>
      <div role="group" aria-label={t.pinKeypad} className="mt-4 grid grid-cols-3 gap-1">
        {digits.slice(0, 9).map((digit) => (
          <button key={digit} type="button" onClick={() => press(digit)} className={key}>
            {digit}
          </button>
        ))}
        <button
          type="button"
          onClick={onCancel}
          className="min-h-12 rounded-control text-body-sm text-canvas-muted hover:bg-canvas"
        >
          {t.cancel}
        </button>
        <button type="button" onClick={() => press(digits[9]!)} className={key}>
          {digits[9]}
        </button>
        <button
          type="button"
          aria-label={t.pinDelete}
          disabled={pin === ""}
          onClick={() => setPin(pin.slice(0, -1))}
          className="grid min-h-12 place-items-center rounded-control text-canvas-muted hover:bg-canvas disabled:text-canvas-muted/40"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5">
            <path
              d="M9 6h10v12H9l-5-6Zm3 3.5 5 5m0-5-5 5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </>
  );
}

/** After the money has gone: how much, to whom, what they see, and what is left. */
function Done({
  sent,
  balance,
  onFinish,
}: {
  readonly sent: Sent;
  readonly balance: number;
  readonly onFinish: () => void;
}) {
  const t = useMessages().transferGuide;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <div className="flex flex-1 flex-col pt-10 text-center">
      <span
        aria-hidden="true"
        className="mx-auto grid size-12 place-items-center rounded-full bg-canvas-bank text-canvas-raised"
      >
        <svg viewBox="0 0 24 24" className="size-6">
          <path d="m6 12.5 4 4 8-9" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
      </span>
      <h3 ref={heading} tabIndex={-1} className="mt-4 text-title font-semibold outline-none">
        {t.done}
      </h3>
      <p role="status" className="mt-1 text-body-sm text-canvas-muted">
        {t.sent(t.money(sent.amount))}
      </p>
      <dl className="mt-6 grid gap-1 rounded-control bg-canvas px-4 py-3 text-left text-caption">
        <div className="flex justify-between gap-3">
          <dt className="text-canvas-muted">{t.memo}</dt>
          <dd>{sent.memo}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-canvas-muted">{t.fee}</dt>
          <dd>{t.free}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-canvas-muted">{t.left}</dt>
          <dd className="tabular-nums">{t.money(balance)}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={onFinish}
        className="mt-auto min-h-12 w-full rounded-control bg-canvas-bank px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-bank/90"
      >
        {t.ok}
      </button>
    </div>
  );
}

function BackIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="-ml-1 size-6 text-canvas-ink">
      <path
        d="m14.5 6-6 6 6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
