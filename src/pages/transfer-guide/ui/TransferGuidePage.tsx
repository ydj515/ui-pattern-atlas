import { useEffect, useState } from "react";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { formatKoreanAmount } from "@/shared/ui/patterns/transfer-amount/AmountInput";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  DemoToast,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

type Method = "preset" | "add" | "keypad";
const METHODS: readonly Method[] = ["preset", "add", "keypad"];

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

// Catalog entries for what the demo uses: the amount field and its buttons, the keypad, the
// amount read back in words and the notices.
const relatedSlugs = ["transfer-amount", "numeric-keypad", "button-group", "helper-text", "toast"];

export function TransferGuidePage() {
  const t = useMessages().transferGuide;
  const locale = useLocale();
  const [request, setRequest] = useState<Request>("dues");
  const [method, setMethod] = useState<Method>("preset");
  const [amount, setAmount] = useState(0);
  const [taps, setTaps] = useState(0);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  function change(next: number) {
    setAmount(next);
    setTaps((current) => current + 1);
  }

  function press(key: (typeof KEYS)[number]) {
    const digits = amount === 0 ? key.replace(/^0+/, "") : `${amount}${key}`;
    change(Number(digits.slice(0, MAX_DIGITS)) || 0);
  }

  function send() {
    if (amount !== ASKED[request]) {
      showToast(t.mismatch(t.money(ASKED[request])));
      return;
    }
    showToast(t.sent(t.money(amount)));
  }

  function restart() {
    setAmount(0);
    setTaps(0);
  }

  function reset() {
    setRequest("dues");
    setMethod("preset");
    setToast(null);
    restart();
  }

  // Korean pages read the amount the way it is said; English pages in short form.
  const read =
    locale === "ko"
      ? formatKoreanAmount(amount)
      : new Intl.NumberFormat("en-US", { notation: "compact" }).format(amount);
  const over = amount > BALANCE;
  const choice: Method = request === "dues" ? "preset" : request === "dinner" ? "keypad" : "add";
  const key =
    "grid min-h-11 place-items-center rounded-control text-title md:min-h-12 font-medium tabular-nums hover:bg-canvas active:bg-canvas";
  const chip =
    "min-h-10 rounded-control bg-canvas text-body-sm font-medium tabular-nums hover:bg-canvas-muted/20 aria-pressed:bg-canvas-bank aria-pressed:text-canvas-raised";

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
              <ol className="flex flex-1 flex-col justify-end gap-3 bg-canvas px-3 py-4">
                <li className="flex justify-end">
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
              aria-label={t.payScreen}
              className="flex flex-col rounded-surface bg-canvas-raised px-5 pb-5 text-canvas-ink scheme-light md:h-[36rem] md:w-80"
            >
              <header className="flex min-h-11 items-center">
                <BackIcon />
              </header>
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
              <p id="transfer-amount-read" aria-live="polite" className="mt-1 min-h-5 text-caption">
                {over ? (
                  <span className="font-medium text-canvas-danger">{t.over}</span>
                ) : amount > 0 ? (
                  <span className="text-canvas-muted">{read}</span>
                ) : null}
              </p>
              <p className="mt-3 self-start rounded-full bg-canvas px-3 py-1 text-caption text-canvas-muted tabular-nums">
                {t.balance(t.money(BALANCE))}
              </p>
              <div className="mt-auto pt-4">
                {method === "preset" && (
                  <div role="group" aria-label={t.presets} className="grid grid-cols-5 gap-1.5">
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
                  type="button"
                  onClick={send}
                  disabled={amount === 0 || over}
                  className="mt-2 min-h-12 w-full rounded-control bg-canvas-bank px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-bank/90 disabled:bg-canvas-bank/25"
                >
                  {amount === 0 ? t.sendEmpty : t.send(t.money(amount))}
                </button>
              </div>
            </section>
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[choice]}
        reason={t.reasons[request]}
        note={choice === "keypad" ? undefined : t.note}
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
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
