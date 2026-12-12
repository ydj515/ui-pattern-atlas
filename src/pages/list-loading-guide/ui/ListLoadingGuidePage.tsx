import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { alsoRecommend, guideNotes, recommend } from "@/entities/flow-guide/model/rules";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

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

type Method = (typeof GUIDE_RULES.listGuide.methods)[number];
const METHODS = GUIDE_RULES.listGuide.methods;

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
const relatedSlugs = GUIDE_RULES.listGuide.related;

/** What shoppers go by when they pick a keyboard, which decides the card layout to suggest. */
type Pick = "compare" | "look" | "scan";
const PICKS: readonly Pick[] = ["compare", "look", "scan"];
/** A made-up price per product, the same on every visit. */
const priceOf = (item: number) => 19_900 + ((item * 7) % 20) * 4_000;
/** A made-up rating from 4.2 to 4.9 and review count per product. */
const ratingOf = (item: number) => (4.2 + ((item * 3) % 8) / 10).toFixed(1);
const reviewsOf = (item: number) => 37 + ((item * 137) % 2_400);
/** A made-up discount, and the list price it comes off, as shops show both. */
const discountOf = (item: number) => [0, 10, 5, 15][item % 4]!;
const listPriceOf = (item: number) =>
  Math.round(priceOf(item) / (1 - discountOf(item) / 100) / 100) * 100;
const arrivesTomorrow = (item: number) => item % 3 !== 0;

/** Quick filters above the results: arriving tomorrow, on sale, rated 4.5 or more. */
type Filter = "fast" | "sale" | "top";
const FILTERS: readonly Filter[] = ["fast", "sale", "top"];
const PASSES: Record<Filter, (item: number) => boolean> = {
  fast: arrivesTomorrow,
  sale: (item) => discountOf(item) > 0,
  top: (item) => Number(ratingOf(item)) >= 4.5,
};

type Sort = "recommended" | "low" | "reviews";
const SORTS: readonly Sort[] = ["recommended", "low", "reviews"];

/** How the product cards are laid out: rows with the photo beside, big photos or small ones. */
type View = "list" | "grid" | "dense";
const VIEWS: readonly View[] = ["list", "grid", "dense"];
const VIEW_LIST: Record<View, string> = {
  list: "grid gap-3 md:grid-cols-2",
  grid: "grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6",
  dense: "grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-4 md:grid-cols-7 lg:grid-cols-8",
};

export function ListLoadingGuidePage() {
  const t = useMessages().listGuide;
  const [count, setCount] = useState<Count>("few");
  const [rules, setRules] = useState<Rules>(RULES_OFF);
  const [method, setMethod] = useState<Method>("pages");
  const [page, setPage] = useState(1);
  const [shown, setShown] = useState(BATCH);
  const [detail, setDetail] = useState<number | null>(null);
  const detailHeading = useRef<HTMLHeadingElement>(null);
  const [sort, setSort] = useState<Sort>("recommended");
  const [view, setView] = useState<View>("grid");
  const [pick, setPick] = useState<Pick>("compare");
  const [cart, setCart] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [filters, setFilters] = useState<readonly Filter[]>([]);
  // What is typed in the search box, and what the results were last searched for.
  const [typed, setTyped] = useState(t.query);
  const [searched, setSearched] = useState(t.query);
  const [wished, setWished] = useState<readonly number[]>([]);
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Where the results were scrolled to, and where they were when a product opened.
  const lastTop = useRef(0);
  const savedTop = useRef(0);

  const all = TOTAL[count];
  // Every product that passes the filter, in the chosen order; the method decides how much shows.
  const order = useMemo(() => {
    // The first search is the one the shopper came with; it finds every product here.
    const words = searched.trim().toLowerCase();
    const matches = (item: number) =>
      words === "" ||
      words === t.query.trim().toLowerCase() ||
      t.products[(item - 1) % t.products.length]!.toLowerCase().includes(words);
    const ids = Array.from({ length: all }, (_, index) => index + 1).filter(
      (item) => matches(item) && filters.every((filter) => PASSES[filter](item)),
    );
    if (sort === "low") ids.sort((a, b) => priceOf(a) - priceOf(b) || a - b);
    if (sort === "reviews") ids.sort((a, b) => reviewsOf(b) - reviewsOf(a) || a - b);
    return ids;
  }, [all, sort, filters, searched, t.query, t.products]);
  const total = order.length;
  const first = method === "pages" ? (page - 1) * BATCH + 1 : 1;
  const last = method === "pages" ? Math.min(page * BATCH, total) : Math.min(shown, total);
  const items = order.slice(first - 1, last);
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

  // A batch that fits without scrolling can never be scrolled to its end, so the next one loads
  // as soon as the list has no overflow: after a render, and when a resize reflows the cards.
  const fillCheck = useRef<() => void>(() => {});
  useLayoutEffect(() => {
    fillCheck.current = () => {
      const element = scroller.current;
      if (method !== "infinite" || detail !== null || shown >= total || !element) return;
      if (element.clientHeight > 0 && element.scrollHeight <= element.clientHeight) load();
    };
    fillCheck.current();
  });
  useEffect(() => {
    const element = scroller.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => fillCheck.current());
    observer.observe(element);
    return () => observer.disconnect();
  }, [detail, method]);
  // The product list reflows on its own when the column count changes, so it is watched too,
  // each time it mounts.
  const watchList = useCallback((list: HTMLUListElement | null) => {
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => fillCheck.current());
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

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
    setQuantity(1);
    setDetail(item);
    // The pressed card goes away with the list, so the product page takes the focus.
    requestAnimationFrame(() => detailHeading.current?.focus());
  }

  function toggleWish(item: number) {
    const on = !wished.includes(item);
    setWished(on ? [...wished, item] : wished.filter((other) => other !== item));
    showToast(on ? t.wishAdded : t.wishRemoved);
  }

  function addToCart(item: number) {
    setCart(cart + quantity);
    showToast(t.added(name(item), quantity));
  }

  /** Page numbers keep the page and its place; the others start again from the first 12. */
  function back() {
    const item = detail;
    // Back on the card that was opened when the list still has it, else on the results.
    requestAnimationFrame(() =>
      (
        scroller.current?.querySelector<HTMLButtonElement>(`[data-product="${item}"]`) ??
        scroller.current
      )?.focus({ preventScroll: true }),
    );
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
    setSort("recommended");
    setView("grid");
    setPick("compare");
    setCart(0);
    setFilters([]);
    setTyped(t.query);
    setSearched(t.query);
    setWished([]);
    setToast(null);
    restart();
  }
  const facts = { count, ...rules, pick };
  const recommendation = recommend(GUIDE_RULES.listGuide, facts);
  const notes = guideNotes(GUIDE_RULES.listGuide, facts).map((note) => t[note]);
  const viewChoice = alsoRecommend(GUIDE_RULES.listGuide, facts);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            t.summary.results(all),
            rules.footer ? t.summary.footer : t.summary.noFooter,
            rules.revisit ? t.summary.revisit : t.summary.noRevisit,
            t.summary.picks[pick],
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
          <SegmentedCondition
            label={t.pick}
            options={PICKS.map((item) => ({ value: item, label: t.picks[item] }))}
            value={pick}
            onChange={setPick}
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
              <form
                role="search"
                onSubmit={(event) => {
                  event.preventDefault();
                  setSearched(typed);
                  setDetail(null);
                  restart();
                }}
                className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-control bg-canvas px-3 text-body-sm"
              >
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0">
                  <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" />
                  <path d="m10.5 10.5 3 3" stroke="currentColor" />
                </svg>
                <input
                  type="search"
                  enterKeyHint="search"
                  aria-label={t.search}
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent outline-none"
                />
              </form>
              <span
                role="img"
                aria-label={t.cartCount(cart)}
                className="relative grid size-10 place-items-center"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                  <path
                    d="M2.5 3.5h2l1.8 9h9.2l1.5-6.5H5.4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="7.5" cy="16" r="1.25" fill="currentColor" />
                  <circle cx="14" cy="16" r="1.25" fill="currentColor" />
                </svg>
                {cart > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0 grid min-w-4 place-items-center rounded-full bg-canvas-danger px-1 text-micro leading-4 font-semibold text-canvas-raised tabular-nums"
                  >
                    {cart}
                  </span>
                )}
              </span>
            </header>
            {detail !== null ? (
              <div className="grid h-118 content-start gap-4 overflow-y-auto p-4 md:h-122 md:grid-cols-2 md:p-6">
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
                  <h2
                    ref={detailHeading}
                    tabIndex={-1}
                    className="text-title font-medium outline-none"
                  >
                    {name(detail)}
                  </h2>
                  <p className="mt-1 text-caption text-canvas-muted">
                    {t.rating(ratingOf(detail), reviewsOf(detail))}
                  </p>
                  <Price item={detail} large />
                  <p className="mt-2 text-body-sm">
                    <span className="font-semibold text-canvas-success">
                      {arrivesTomorrow(detail) ? t.arriveTomorrow : t.arriveLater}
                    </span>{" "}
                    <span className="text-canvas-muted">· {t.freeShipping}</span>
                  </p>
                  <div className="mt-4 flex items-center gap-3">
                    <span className="text-body-sm">{t.quantityLabel}</span>
                    <span className="inline-flex items-center rounded-control border border-canvas-muted/50">
                      <button
                        type="button"
                        aria-label={t.decrease}
                        disabled={quantity === 1}
                        onClick={() => setQuantity(quantity - 1)}
                        className="grid size-10 place-items-center disabled:text-canvas-muted/50"
                      >
                        −
                      </button>
                      <output
                        aria-live="polite"
                        className="w-8 text-center text-body-sm tabular-nums"
                      >
                        {quantity}
                      </output>
                      <button
                        type="button"
                        aria-label={t.increase}
                        disabled={quantity === 9}
                        onClick={() => setQuantity(quantity + 1)}
                        className="grid size-10 place-items-center disabled:text-canvas-muted/50"
                      >
                        +
                      </button>
                    </span>
                    <span className="ml-auto text-body-sm font-semibold tabular-nums">
                      {t.won(priceOf(detail) * quantity)}
                    </span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      aria-label={t.wish}
                      aria-pressed={wished.includes(detail)}
                      onClick={() => toggleWish(detail)}
                      className="grid size-12 shrink-0 place-items-center rounded-control border border-canvas-muted/50 text-canvas-muted hover:bg-canvas aria-pressed:text-canvas-danger"
                    >
                      <Heart filled={wished.includes(detail)} />
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(detail)}
                      className="h-12 flex-1 rounded-control bg-canvas-ink text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                    >
                      {t.addToCart}
                    </button>
                  </div>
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
                <div
                  role="group"
                  aria-label={t.filterLabel}
                  className="-mx-4 flex gap-2 overflow-x-auto px-4 pt-3 text-caption md:mx-0 md:px-0"
                >
                  {FILTERS.map((filter) => (
                    <button
                      key={filter}
                      type="button"
                      aria-pressed={filters.includes(filter)}
                      onClick={() => {
                        setFilters(
                          filters.includes(filter)
                            ? filters.filter((other) => other !== filter)
                            : [...filters, filter],
                        );
                        restart();
                      }}
                      className="min-h-8 shrink-0 rounded-full border border-canvas-muted/40 px-3 text-canvas-ink hover:bg-canvas aria-pressed:border-canvas-ink aria-pressed:bg-canvas-ink aria-pressed:text-canvas-raised"
                    >
                      {t.filters[filter]}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 py-2 text-caption text-canvas-muted">
                  <p>{t.resultCount(total)}</p>
                  <div role="group" aria-label={t.viewLabel} className="ml-auto flex items-center">
                    {VIEWS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-label={t.views[item]}
                        aria-pressed={view === item}
                        onClick={() => setView(item)}
                        className="grid size-9 place-items-center rounded-control text-canvas-muted hover:bg-canvas aria-pressed:text-canvas-ink"
                      >
                        <ViewIcon view={item} />
                      </button>
                    ))}
                  </div>
                  <label className="flex items-center">
                    <span className="sr-only">{t.sortLabel}</span>
                    <select
                      value={sort}
                      onChange={(event) => {
                        setSort(event.target.value as Sort);
                        restart();
                      }}
                      className="min-h-9 rounded-control bg-transparent px-1 text-caption text-canvas-ink hover:bg-canvas"
                    >
                      {SORTS.map((item) => (
                        <option key={item} value={item}>
                          {t.sorts[item]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {total === 0 && (
                  <div className="grid justify-items-center gap-2 py-12 text-center">
                    <p className="text-body-sm font-medium text-canvas-ink">
                      {t.noProducts(searched.trim())}
                    </p>
                    <p className="text-caption text-canvas-muted">{t.noProductsHint}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setTyped(t.query);
                        setSearched(t.query);
                        setFilters([]);
                        restart();
                      }}
                      className="mt-1 min-h-10 rounded-control border border-canvas-muted/40 px-4 text-body-sm font-medium text-canvas-ink hover:bg-canvas"
                    >
                      {t.clearSearch}
                    </button>
                  </div>
                )}
                <ul ref={watchList} className={VIEW_LIST[view]}>
                  {items.map((item) => (
                    <li key={item} className="relative">
                      <button
                        type="button"
                        data-product={item}
                        onClick={() => open(item)}
                        className={`w-full rounded-control text-left hover:opacity-80 ${view === "list" ? "flex items-center gap-3" : ""}`}
                      >
                        <span className={`block ${view === "list" ? "w-24 shrink-0 md:w-28" : ""}`}>
                          <ProductTile item={item} />
                        </span>
                        <span className="block min-w-0 flex-1">
                          <span
                            className={`block truncate ${view === "dense" ? "mt-1 text-caption" : "text-body-sm"} ${view === "grid" ? "mt-1.5" : ""}`}
                          >
                            {name(item)}
                          </span>
                          <Price item={item} />
                          {view !== "dense" && (
                            <>
                              <span className="block truncate text-micro text-canvas-muted">
                                {t.rating(ratingOf(item), reviewsOf(item))}
                              </span>
                              <span
                                className={`block text-micro font-medium ${arrivesTomorrow(item) ? "text-canvas-success" : "text-canvas-muted"}`}
                              >
                                {arrivesTomorrow(item) ? t.arriveTomorrow : t.arriveLater}
                              </span>
                            </>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label={t.wishItem(name(item))}
                        aria-pressed={wished.includes(item)}
                        onClick={() => toggleWish(item)}
                        className={`absolute top-1 grid place-items-center rounded-full text-canvas-muted hover:text-canvas-danger aria-pressed:text-canvas-danger ${view === "list" ? "left-15 size-8 md:left-19" : view === "dense" ? "right-0.5 size-7" : "right-1 size-8"}`}
                      >
                        <Heart filled={wished.includes(item)} />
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
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
        note={notes.join(" ") || undefined}
        also={
          viewChoice && {
            label: t.viewLabel,
            choice: t.views[viewChoice.choose],
            reason: t.viewReasons[viewChoice.reason],
          }
        }
        tradeoffs={METHODS.map((item) => ({ label: t[item], ...t.tradeoffs[item] }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

function Heart({ filled }: { readonly filled: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
      <path
        d="M10 16.5s-6-3.6-6-8A3.3 3.3 0 0 1 10 6.3a3.3 3.3 0 0 1 6 2.2c0 4.4-6 8-6 8Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ViewIcon({ view }: { readonly view: View }) {
  const cells =
    view === "list"
      ? [0, 6, 12].flatMap((y) => [
          { x: 2, y: y + 2, w: 4, h: 4 },
          { x: 8, y: y + 3, w: 10, h: 2 },
        ])
      : Array.from({ length: view === "grid" ? 4 : 9 }, (_, index) => {
          const side = view === "grid" ? 2 : 3;
          const size = view === "grid" ? 7 : 4.5;
          const step = 16 / side;
          return {
            x: 2 + (index % side) * step,
            y: 2 + Math.floor(index / side) * step,
            w: size,
            h: size,
          };
        });
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4.5">
      {cells.map((cell, index) => (
        <rect
          key={index}
          x={cell.x}
          y={cell.y}
          width={cell.w}
          height={cell.h}
          rx="1"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

/** The sale price, with the discount and the list price above it when there is one. */
function Price({ item, large = false }: { readonly item: number; readonly large?: boolean }) {
  const t = useMessages().listGuide;
  const discount = discountOf(item);
  return (
    <span className={`block ${large ? "mt-3" : ""}`}>
      {discount > 0 && (
        <span className={`flex items-baseline gap-1 ${large ? "text-body-sm" : "text-micro"}`}>
          <span className="font-semibold text-canvas-danger">{t.discount(discount)}</span>
          <s className="text-canvas-muted tabular-nums">
            <span className="sr-only">{t.listPrice} </span>
            {t.won(listPriceOf(item))}
          </s>
        </span>
      )}
      <span
        className={`block font-semibold tabular-nums ${large ? "text-headword" : "text-body-sm"}`}
      >
        {t.won(priceOf(item))}
      </span>
    </span>
  );
}

type Layout = "full" | "tenkeyless" | "compact" | "numpad" | "split";

/** How each of the twelve products is drawn, in the order of their names. */
const KEYBOARDS: readonly { layout: Layout; dark: boolean; mouse?: boolean }[] = [
  { layout: "full", dark: false },
  { layout: "tenkeyless", dark: true },
  { layout: "compact", dark: false },
  { layout: "numpad", dark: true },
  { layout: "tenkeyless", dark: false },
  { layout: "split", dark: true },
  { layout: "full", dark: true },
  { layout: "compact", dark: true },
  { layout: "full", dark: false },
  { layout: "split", dark: false },
  { layout: "tenkeyless", dark: false },
  { layout: "tenkeyless", dark: true, mouse: true },
];
const COLUMNS: Record<Layout, number> = {
  full: 18,
  tenkeyless: 15,
  compact: 12,
  numpad: 4,
  split: 7,
};
/** One key's width and height, and the rows of keys, on the tile's 100 × 100 grid. */
const KEY = 4.4;
const ROWS = 5;
const EDGE = 1.5;

/** A product photo stand-in: the keyboard drawn from above, varied by layout and colour. */
function ProductTile({ item, large = false }: { readonly item: number; readonly large?: boolean }) {
  const id = useId();
  const keyboard = KEYBOARDS[(item - 1) % KEYBOARDS.length]!;
  const columns = COLUMNS[keyboard.layout];
  const boardWidth = columns * KEY + 2 * EDGE;
  const halves = keyboard.layout === "split" ? 2 : 1;
  const gap = 8;
  const mouseWidth = keyboard.mouse ? 14 : 0;
  const width = halves * boardWidth + (halves - 1) * gap + mouseWidth;
  const left = (100 - width) / 2;
  const top = 50 - (ROWS * KEY + 2 * EDGE) / 2;
  const body = keyboard.dark ? "fill-canvas-ink/85" : "fill-canvas-raised stroke-canvas-muted/60";
  const key = keyboard.dark ? "fill-canvas-muted/70" : "fill-canvas-muted/35";
  const boards = Array.from({ length: halves }, (_, half) => left + half * (boardWidth + gap));
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 100 100"
      className={`block w-full rounded-control ${item % 2 ? "bg-canvas" : "bg-canvas-muted/20"} ${large ? "h-40 md:h-80" : "aspect-square"}`}
    >
      {boards.map((x, half) => {
        const pattern = `${id}-${half}`;
        const keysLeft = x + EDGE;
        const bottom = top + EDGE + (ROWS - 1) * KEY;
        // The space bar takes the middle of the bottom row on boards wide enough for one.
        const space = columns >= 7 ? columns - 4 : 0;
        return (
          <g key={half}>
            <defs>
              <pattern
                id={pattern}
                x={keysLeft}
                y={top + EDGE}
                width={KEY}
                height={KEY}
                patternUnits="userSpaceOnUse"
              >
                <rect
                  x="0.4"
                  y="0.4"
                  width={KEY - 0.8}
                  height={KEY - 0.8}
                  rx="0.6"
                  className={key}
                />
              </pattern>
            </defs>
            <rect
              x={x}
              y={top}
              width={boardWidth}
              height={ROWS * KEY + 2 * EDGE}
              rx="2"
              strokeWidth="0.6"
              className={body}
            />
            <rect
              x={keysLeft}
              y={top + EDGE}
              width={columns * KEY}
              height={(space ? ROWS - 1 : ROWS) * KEY}
              fill={`url(#${pattern})`}
            />
            {space > 0 &&
              [
                [0, 2],
                [2, space],
                [2 + space, columns - 2 - space],
              ].map(([from, span]) => (
                <rect
                  key={from}
                  x={keysLeft + from! * KEY + 0.4}
                  y={bottom + 0.4}
                  width={span! * KEY - 0.8}
                  height={KEY - 0.8}
                  rx="0.6"
                  className={key}
                />
              ))}
          </g>
        );
      })}
      {keyboard.mouse && (
        <rect
          x={left + width - 10}
          y={45}
          width="10"
          height="15"
          rx="5"
          strokeWidth="0.6"
          className={body}
        />
      )}
    </svg>
  );
}
