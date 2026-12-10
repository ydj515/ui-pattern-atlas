import { useEffect, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { NumberStepper } from "@/shared/ui/patterns/number-stepper/NumberStepper";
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

import {
  FREE_FROM,
  ITEMS,
  PRICES,
  SIZES,
  fitQuantity,
  listOptions,
  maxOf,
  quantityProblem,
  shippingOf,
  stepOf,
  wantedQuantity,
  type Item,
  type Rules,
  type Size,
} from "@/pages/number-input-guide/model/cart";
import { ItemPicture } from "@/pages/number-input-guide/ui/ItemPicture";

type Method = "stepper" | "list" | "typed";
const METHODS: readonly Method[] = ["stepper", "list", "typed"];

// Catalog entries for what the demo uses: the quantity controls, the cart, checking a typed
// number, and the notices.
const relatedSlugs = [
  "number-stepper",
  "select",
  "text-field",
  "inline-validation",
  "cart",
  "toast",
];

const RULES_OFF: Rules = { packs: false, stock: false };

/** One cart row's quantity: the number, the text typed for it, and whether the list gave way. */
interface Line {
  readonly quantity: number | null;
  readonly text: string;
  readonly typing: boolean;
}

const line = (quantity: number | null): Line => ({
  quantity,
  text: quantity === null ? "" : String(quantity),
  typing: false,
});
const START: Record<Item, Line> = { coffee: line(1), nuts: line(1) };

export function NumberInputGuidePage() {
  const messages = useMessages();
  const t = messages.numberGuide;
  const [size, setSize] = useState<Size>("few");
  const [rules, setRules] = useState<Rules>(RULES_OFF);
  const [method, setMethod] = useState<Method>("stepper");
  const [lines, setLines] = useState<Record<Item, Line>>(START);
  const [spoken, setSpoken] = useState("");
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);

  // Packs and the sale limit are the latte's; the nuts sell one at a time.
  const rulesOf = (item: Item) => (item === "coffee" ? rules : RULES_OFF);
  const problemOf = (item: Item) => quantityProblem(lines[item].quantity, rulesOf(item));
  const problem = problemOf("coffee") ?? problemOf("nuts");
  const subtotal = problem
    ? 0
    : ITEMS.reduce((sum, item) => sum + lines[item].quantity! * PRICES[item], 0);
  const shipping = problem ? 0 : shippingOf(subtotal);

  // A toast stays for a moment; a newer one restarts the wait.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  function showToast(next: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text: next }));
  }

  function update(item: Item, next: Partial<Line>) {
    setLines((current) => ({ ...current, [item]: { ...current[item], ...next } }));
  }

  function change(item: Item, quantity: number) {
    update(item, { quantity, text: String(quantity) });
    setSpoken(t.changed(t.items[item].name, t.count(quantity)));
  }

  /** A rule change keeps the lattes in the cart unless they no longer sell that way. */
  function changeRules(next: Partial<Rules>) {
    const nextRules = { ...rules, ...next };
    setRules(nextRules);
    const quantity = lines.coffee.quantity;
    if (quantity === null) return;
    const fitted = fitQuantity(quantity, nextRules);
    if (fitted === quantity) return;
    change("coffee", fitted);
    showToast(fitted < quantity ? t.adjusted.stock : t.adjusted.pack(t.count(fitted)));
  }

  function order() {
    showToast(problem ? t.problems[problem] : t.ordered(t.won(subtotal + shipping)));
  }

  function reset() {
    setSize("few");
    setRules(RULES_OFF);
    setMethod("stepper");
    setLines(START);
    setSpoken("");
    setToast(null);
  }

  function control(item: Item) {
    const { quantity, text, typing } = lines[item];
    const itemRules = rulesOf(item);
    const label = `${t.items[item].name} ${t.quantity}`;
    if (method === "stepper") {
      return (
        <div className="[&_button]:size-10 [&_input]:h-10 [&_label]:sr-only [&_label+div]:mt-0">
          <NumberStepper
            label={label}
            value={quantity ?? stepOf(itemRules)}
            min={stepOf(itemRules)}
            max={maxOf(itemRules)}
            step={stepOf(itemRules)}
            decreaseLabel={messages.guides.decrease}
            increaseLabel={messages.guides.increase}
            onChange={(next) => change(item, next)}
          />
        </div>
      );
    }
    const { options, more } = listOptions(itemRules);
    if (method === "list" && !typing && (quantity === null || options.includes(quantity))) {
      return (
        <select
          aria-label={label}
          value={quantity ?? ""}
          onChange={(event) => {
            const next = Number(event.target.value);
            change(item, next);
            if (next === more) update(item, { typing: true });
          }}
          className="h-10 min-w-24 rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm tabular-nums"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {t.count(option)}
            </option>
          ))}
          {more !== null && <option value={more}>{t.more(t.count(more))}</option>}
        </select>
      );
    }
    return (
      <input
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        // The list's "10+" gives way to this field, which takes the focus the list had.
        autoFocus={typing}
        value={text}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 4);
          update(item, { text: digits, quantity: digits ? Number(digits) : null });
        }}
        className="h-10 w-20 rounded-control border border-canvas-muted/50 px-3 text-center text-body-sm tabular-nums focus:border-canvas-ink focus:outline-none"
      />
    );
  }

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            t.summary.wanted(t.count(wantedQuantity(size, rules))),
            t.summary.price,
            rules.packs ? t.summary.packs : t.summary.single,
            rules.stock ? t.summary.stock : t.summary.plenty,
          ]}
        >
          <SegmentedCondition
            label={t.size}
            options={SIZES.map((item) => ({ value: item, label: t.sizes[item] }))}
            value={size}
            onChange={setSize}
          />
          <CheckboxCondition
            label={t.packs}
            checked={rules.packs}
            onChange={(checked) => changeRules({ packs: checked })}
          />
          <CheckboxCondition
            label={t.stock}
            checked={rules.stock}
            onChange={(checked) => changeRules({ stock: checked })}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="number-method"
          options={METHODS.map((item) => ({ value: item, label: t[item] }))}
          value={method}
          onChange={(next) => {
            setMethod(next);
            setLines((current) => ({
              coffee: line(current.coffee.quantity),
              nuts: line(current.nuts.quantity),
            }));
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative grid w-full max-w-4xl rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:grid-cols-[3fr_2fr]">
            <div className="p-4 md:p-6 lg:p-8">
              <h2 className="text-title font-medium">
                {t.cart} <span className="text-canvas-muted">{ITEMS.length}</span>
              </h2>
              <ul className="mt-3">
                {ITEMS.map((item) => {
                  const itemProblem = problemOf(item);
                  const quantity = lines[item].quantity;
                  return (
                    <li
                      key={item}
                      className="flex gap-3 border-t border-canvas-muted/25 py-3 md:gap-4 md:py-4"
                    >
                      <ItemPicture item={item} label={t.items[item].picture} />
                      <div className="min-w-0 flex-1">
                        {item === "coffee" && (
                          <p className="text-caption text-canvas-muted">{t.shop}</p>
                        )}
                        <p className="text-body-sm font-medium">{t.items[item].name}</p>
                        <p className="text-caption text-canvas-muted">
                          {t.items[item].option} · {t.unitPrice(t.won(PRICES[item]))}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                          {control(item)}
                          <p className="text-body-sm font-semibold tabular-nums">
                            {itemProblem ? "–" : t.won(quantity! * PRICES[item])}
                          </p>
                        </div>
                        <p className="mt-1 min-h-5 text-caption font-medium" aria-live="polite">
                          {itemProblem && t.problems[itemProblem]}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="border-t border-canvas-muted/25 pt-3 text-caption text-canvas-muted">
                {problem
                  ? t.freeLeft(t.won(FREE_FROM))
                  : shipping
                    ? t.freeLeft(t.won(FREE_FROM - subtotal))
                    : t.freeShipping}
              </p>
            </div>
            <div className="border-canvas-muted/25 p-4 max-md:border-t md:border-l md:p-6 lg:p-8">
              <h2 className="text-body-sm font-semibold">{t.orderSummary}</h2>
              <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 text-body-sm tabular-nums">
                <dt className="text-canvas-muted">{t.subtotal}</dt>
                <dd className="text-right">{t.won(subtotal)}</dd>
                <dt className="text-canvas-muted">{t.shipping}</dt>
                <dd className="text-right">{shipping || problem ? t.won(shipping) : t.free}</dd>
                <dt className="mt-2 border-t border-canvas-muted/25 pt-2 font-medium">{t.total}</dt>
                <dd className="mt-2 border-t border-canvas-muted/25 pt-2 text-right text-headword font-semibold">
                  {t.won(subtotal + shipping)}
                </dd>
              </dl>
              <button
                type="button"
                onClick={order}
                className="mt-4 h-12 w-full rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
              >
                {t.order}
              </button>
              <p role="status" className="sr-only">
                {spoken}
              </p>
            </div>
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[size === "many" ? (rules.packs ? "list" : "typed") : "stepper"]}
        reason={t.reasons[size === "many" ? (rules.packs ? "packs" : "many") : "few"]}
        note={
          [rules.packs && size === "few" && t.packNote, rules.stock && t.stockNote]
            .filter(Boolean)
            .join(" ") || undefined
        }
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}
