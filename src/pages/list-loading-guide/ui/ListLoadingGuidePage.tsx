import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { Pagination } from "@/shared/ui/patterns/pagination/Pagination";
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

type Count = "few" | "many";
const COUNTS: readonly Count[] = ["few", "many"];
const TOTAL: Record<Count, number> = { few: 24, many: 300 };

type Method = "pages" | "more" | "infinite";
const METHODS: readonly Method[] = ["pages", "more", "infinite"];

interface Rules {
  /** Shoppers look for the returns link in the footer. */
  readonly footer: boolean;
  /** Shoppers open products and come back to the results. */
  readonly revisit: boolean;
}

const BATCH = 12;
/** Infinite scroll loads the next batch this close to the end, in px. */
const THRESHOLD = 160;
const RULES_OFF: Rules = { footer: false, revisit: false };

// Catalog entries for what the demo uses: the three ways to continue, the footer, coming back
// from a product, and the notices.
const relatedSlugs = [
  "pagination",
  "load-more",
  "infinite-scroll",
  "footer",
  "history-back",
  "toast",
];

/** A made-up price per product, the same on every visit. */
const priceOf = (item: number) => 12_900 + ((item * 7) % 20) * 1_000;

export function ListLoadingGuidePage() {
  const t = useMessages().listGuide;
  const [count, setCount] = useState<Count>("few");
  const [rules, setRules] = useState<Rules>(RULES_OFF);
  const [method, setMethod] = useState<Method>("pages");
  const [page, setPage] = useState(1);
  const [shown, setShown] = useState(BATCH);
  const [detail, setDetail] = useState<number | null>(null);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Where the results were scrolled to, and where they were when a product opened.
  const lastTop = useRef(0);
  const savedTop = useRef(0);

  const total = TOTAL[count];
  const first = method === "pages" ? (page - 1) * BATCH + 1 : 1;
  const last = method === "pages" ? Math.min(page * BATCH, total) : Math.min(shown, total);
  const items = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  const footerShown = method !== "infinite" || shown >= total;
  const name = (item: number) => t.products[(item - 1) % t.products.length]!;

  // A toast stays for a moment; a newer one restarts the wait.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  // Coming back from a product puts the results where the method leaves them.
  useLayoutEffect(() => {
    if (detail === null && scroller.current) scroller.current.scrollTop = lastTop.current;
  }, [detail]);

  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }

  /** Conditions and methods start the results over from the top. */
  function restart() {
    setPage(1);
    setShown(BATCH);
    setDetail(null);
    lastTop.current = 0;
    if (scroller.current) scroller.current.scrollTop = 0;
  }

  function load() {
    setShown((current) => Math.min(total, current + BATCH));
  }

  function onScroll() {
    const element = scroller.current!;
    lastTop.current = element.scrollTop;
    if (
      method === "infinite" &&
      shown < total &&
      element.scrollTop + element.clientHeight >= element.scrollHeight - THRESHOLD
    ) {
      load();
    }
  }

  function changePage(next: number) {
    setPage(next);
    lastTop.current = 0;
    if (scroller.current) scroller.current.scrollTop = 0;
  }

  function open(item: number) {
    savedTop.current = lastTop.current;
    setDetail(item);
  }

  /** Page numbers keep the page and its place; the others start again from the first 12. */
  function back() {
    if (method === "pages") {
      lastTop.current = savedTop.current;
    } else {
      lastTop.current = 0;
      setShown(BATCH);
    }
    setDetail(null);
  }

  function reset() {
    setCount("few");
    setRules(RULES_OFF);
    setMethod("pages");
    setToast(null);
    restart();
  }

  const choice: Method = rules.revisit
    ? "pages"
    : rules.footer
      ? "more"
      : count === "many"
        ? "infinite"
        : "more";
  const reason = rules.revisit
    ? "revisit"
    : rules.footer
      ? "footer"
      : count === "many"
        ? "browse"
        : "few";

  return (
    <SituationGuide entry={t.entry} title={t.title}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            t.summary.results(total),
            rules.footer ? t.summary.footer : t.summary.noFooter,
            rules.revisit ? t.summary.revisit : t.summary.noRevisit,
          ]}
        >
          <SegmentedCondition
            label={t.results}
            options={COUNTS.map((item) => ({ value: item, label: t.counts[item] }))}
            value={count}
            onChange={(next) => {
              setCount(next);
              restart();
            }}
          />
          <CheckboxCondition
            label={t.footer}
            checked={rules.footer}
            onChange={(checked) => setRules({ ...rules, footer: checked })}
          />
          <CheckboxCondition
            label={t.revisit}
            checked={rules.revisit}
            onChange={(checked) => setRules({ ...rules, revisit: checked })}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="list-method"
          options={METHODS.map((item) => ({ value: item, label: t[item] }))}
          value={method}
          onChange={(next) => {
            setMethod(next);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
            <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-canvas-muted/25 px-4 py-3 md:px-6">
              <p className="text-body-sm font-semibold">{t.shop}</p>
              <p
                role="search"
                aria-label={t.search}
                className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-control bg-canvas px-3 text-body-sm"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
                  <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" />
                  <path d="m10.5 10.5 3 3" stroke="currentColor" />
                </svg>
                {t.query}
              </p>
            </header>
            {detail !== null ? (
              <div className="grid h-118 content-start gap-4 p-4 md:h-122 md:grid-cols-2 md:p-6">
                <button
                  type="button"
                  onClick={back}
                  className="min-h-11 justify-self-start text-body-sm font-medium md:col-span-2"
                >
                  <span aria-hidden="true">← </span>
                  {t.back}
                </button>
                <ProductTile item={detail} large />
                <div>
                  <h2 className="text-title font-medium">{name(detail)}</h2>
                  <p className="mt-1 text-headword font-semibold">{t.won(priceOf(detail))}</p>
                  <p className="mt-1 text-caption text-canvas-muted">{t.delivery}</p>
                  <button
                    type="button"
                    onClick={() => showToast(t.added(name(detail)))}
                    className="mt-4 h-12 w-full rounded-control bg-canvas-ink text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                  >
                    {t.addToCart}
                  </button>
                </div>
              </div>
            ) : (
              <div
                ref={scroller}
                role="region"
                aria-label={t.listLabel}
                tabIndex={0}
                onScroll={onScroll}
                className="h-118 overflow-y-auto px-4 focus-visible:outline-2 focus-visible:outline-offset-2 md:h-122 md:px-6"
              >
                <div className="flex items-center justify-between py-3 text-caption text-canvas-muted">
                  <p>{t.resultCount(total)}</p>
                  <p>{t.sort}</p>
                </div>
                <ul className="grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
                  {items.map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => open(item)}
                        className="w-full rounded-control text-left hover:opacity-80"
                      >
                        <ProductTile item={item} />
                        <span className="mt-1.5 block truncate text-body-sm">{name(item)}</span>
                        <span className="block text-body-sm font-semibold tabular-nums">
                          {t.won(priceOf(item))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {method === "pages" && (
                  <div className="flex justify-center py-4">
                    <Pagination
                      page={page}
                      totalPages={Math.ceil(total / BATCH)}
                      onPageChange={changePage}
                      label={t.pagination.label}
                      previousLabel={t.pagination.previous}
                      nextLabel={t.pagination.next}
                      pageLabel={t.pagination.page}
                    />
                  </div>
                )}
                {method === "more" && shown < total && (
                  <button
                    type="button"
                    onClick={load}
                    className="my-4 min-h-11 w-full rounded-control border border-canvas-muted/50 text-body-sm font-medium hover:border-canvas-ink"
                  >
                    {t.moreButton(shown, total)}
                  </button>
                )}
                {method === "infinite" && shown < total && (
                  <p className="py-6 text-center text-caption text-canvas-muted">{t.loading}</p>
                )}
                {footerShown && (
                  <footer className="mt-2 flex flex-wrap gap-x-4 border-t border-canvas-muted/25 pt-3 pb-4 text-caption text-canvas-muted">
                    {t.footerLinks.map((link) => (
                      <button
                        key={link}
                        type="button"
                        onClick={() => showToast(t.openedLink(link))}
                        className="min-h-9 underline underline-offset-2 hover:text-canvas-ink"
                      >
                        {link}
                      </button>
                    ))}
                  </footer>
                )}
              </div>
            )}
            <DemoToast toast={toast} />
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[choice]}
        reason={t.reasons[reason]}
        note={rules.revisit ? t.revisitNote : undefined}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

/** A product photo stand-in: a soft tile with a plain shape, varied by product. */
function ProductTile({ item, large = false }: { readonly item: number; readonly large?: boolean }) {
  const shape = item % 3;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={`block aspect-square w-full rounded-control ${item % 2 ? "bg-canvas" : "bg-canvas-muted/20"} ${large ? "max-md:max-h-48" : ""}`}
    >
      {shape === 0 && (
        <rect x="22" y="38" width="56" height="30" rx="4" className="fill-canvas-muted/60" />
      )}
      {shape === 1 && <circle cx="50" cy="52" r="20" className="fill-canvas-muted/60" />}
      {shape === 2 && <path d="M30 70h40L58 34H42Z" className="fill-canvas-muted/60" />}
    </svg>
  );
}
