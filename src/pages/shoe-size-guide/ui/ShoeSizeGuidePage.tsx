import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { guideNotes, recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useRef, useState } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";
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

import { CartScreen, OrderDetail } from "@/pages/shoe-size-guide/ui/AfterOrder";
import {
  OrderDone,
  OrderSheet,
  type OrderLine,
  type Receipt,
} from "@/pages/shoe-size-guide/ui/OrderScreens";
import { ProductGallery } from "@/pages/shoe-size-guide/ui/ProductGallery";
import { SizeDropdown } from "@/pages/shoe-size-guide/ui/SizeDropdown";
import { SizeGuide } from "@/pages/shoe-size-guide/ui/SizeGuide";

const unitPrice = 89_000;
const baseLikes = 6_592;

// Catalog entries for what the demo uses: choosing a size, stock and restock alerts, quantity,
// saving and the cart, and the photo gallery with its zoom and minimap.
const relatedSlugs = GUIDE_RULES.shoeGuide.related;

/** How many sizes the shoe comes in, one of the guide's conditions. */
type SizeCount = (typeof GUIDE_RULES.shoeGuide.facts.count)[number];

// Sample inventory for the twelve sizes, from 240 to 295 mm in 5 mm steps.
const inventory = [12, 2, 8, 3, 10, 6, 1, 15, 4, 7, 3, 5].map((stock, index) => ({
  size: 240 + index * 5,
  stock,
}));
/** One chosen size and how many pairs of it, in the order they were chosen. */
interface Line {
  readonly size: number;
  readonly quantity: number;
}

export function ShoeSizeGuidePage() {
  const t = useMessages().shoeGuide;
  const [count, setCount] = useState<SizeCount>(4);
  const [variedDates, setVariedDates] = useState(false);
  const [soldOut, setSoldOut] = useState(false);
  const [method, setMethod] = useState<"buttons" | "list">("buttons");
  const [lines, setLines] = useState<readonly Line[]>([]);
  const [showAllStock, setShowAllStock] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [alerts, setAlerts] = useState<ReadonlySet<number>>(new Set());
  const [liked, setLiked] = useState(false);
  // Buying opens the order sheet, and paying the order page, which leads to the order's details;
  // the header's cart opens the cart, which can be ordered too.
  const [screen, setScreen] = useState<"product" | "cart" | "order" | "done" | "detail">("product");
  // What the order sheet is for (the chosen sizes or the cart), what was ordered, and whether
  // that order was cancelled.
  const [source, setSource] = useState<"product" | "cart">("product");
  // What was paid for, with the arrival agreed to at checkout.
  const [ordered, setOrdered] = useState<readonly OrderLine[]>([]);
  // Starts the photo gallery over when the demo resets.
  const [galleryRun, setGalleryRun] = useState(0);
  const [cancelled, setCancelled] = useState(false);
  const cartButton = useRef<HTMLButtonElement>(null);
  const buyButton = useRef<HTMLButtonElement>(null);
  const productHeading = useRef<HTMLHeadingElement>(null);
  // Whether the size guide is open over the product, and what was paid on the last order.
  const [guideOpen, setGuideOpen] = useState(false);
  const guideButton = useRef<HTMLButtonElement>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [cart, setCart] = useState<readonly Line[]>([]);
  const cartPairs = cart.reduce((sum, line) => sum + line.quantity, 0);
  const [spoken, setSpoken] = useState("");
  const [toast, setToast] = useState<{ readonly id: number; readonly text: string } | null>(null);
  const sizeButtons = useRef<HTMLDivElement>(null);
  const lineList = useRef<HTMLUListElement>(null);
  const lineCount = useRef(0);
  const options = inventory.slice(0, count).map(({ size, stock }) => {
    const quantity = soldOut && size === 250 ? 0 : stock;
    let label = "";
    if (quantity === 0) label = t.soldOut;
    else if (showAllStock) label = t.quantity(quantity);
    else if (quantity <= 3) label = t.remaining(quantity);
    return { size, quantity, label, low: quantity > 0 && quantity <= 3 };
  });
  const total = options.reduce((sum, option) => sum + option.quantity, 0);
  const chosen = new Set(lines.map((line) => line.size));
  const pairs = lines.reduce((sum, line) => sum + line.quantity, 0);
  const stockOf = (size: number) => options.find((option) => option.size === size)?.quantity ?? 0;

  // A toast stays for a moment; a newer one restarts the wait.
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toast]);

  // Keep the size just added in view when the lines scroll.
  useEffect(() => {
    if (lines.length > lineCount.current && lineList.current) {
      lineList.current.scrollTop = lineList.current.scrollHeight;
    }
    lineCount.current = lines.length;
  }, [lines.length]);

  function toggleSize(size: number) {
    if (!stockOf(size)) return;
    if (chosen.has(size)) {
      setLines(lines.filter((line) => line.size !== size));
      setSpoken(t.unpicked(size));
    } else {
      setLines([...lines, { size, quantity: 1 }]);
      setSpoken(t.picked(size, arrival(size)));
    }
  }
  function setQuantity(size: number, quantity: number) {
    setLines(lines.map((line) => (line.size === size ? { ...line, quantity } : line)));
  }
  function toggleAlert(size: number) {
    const next = new Set(alerts);
    if (next.has(size)) next.delete(size);
    else next.add(size);
    setAlerts(next);
    showToast(next.has(size) ? t.restockSet(size) : t.restockOff(size));
  }
  function closeGuide() {
    setGuideOpen(false);
    requestAnimationFrame(() => guideButton.current?.focus());
  }
  function showToast(text: string) {
    setToast((current) => ({ id: (current?.id ?? 0) + 1, text }));
  }
  function order(kind: "cart" | "buy") {
    if (lines.length === 0) {
      showToast(t.needSize);
      if (method === "list") setListOpen(true);
      else sizeButtons.current?.querySelector<HTMLButtonElement>("button:enabled")?.focus();
      return;
    }
    if (kind === "cart") {
      // A size already in the cart adds up, up to what is in stock.
      const next = [...cart];
      for (const line of lines) {
        const at = next.findIndex((item) => item.size === line.size);
        const quantity = Math.min(stockOf(line.size), (next[at]?.quantity ?? 0) + line.quantity);
        if (at < 0) next.push({ size: line.size, quantity });
        else next[at] = { size: line.size, quantity };
      }
      setCart(next);
      // Only what fit under the stock counts; a full cart says so.
      const total = (list: readonly Line[]) => list.reduce((sum, line) => sum + line.quantity, 0);
      const more = total(next) - total(cart);
      showToast(more > 0 ? t.added(more) : t.cartAtStock);
    } else {
      setSource("product");
      setScreen("order");
    }
  }
  function updateAvailability(nextCount: SizeCount, nextSoldOut: boolean) {
    const available = inventory
      .slice(0, nextCount)
      .filter(({ size }) => !(nextSoldOut && size === 250))
      .map(({ size }) => size);
    const kept = lines.filter((line) => available.includes(line.size));
    // The cart follows too, so a size that is gone can't be paid for from it.
    const keptCart = cart.filter((line) => available.includes(line.size));
    if (kept.length < lines.length) setLines(kept);
    if (keptCart.length < cart.length) setCart(keptCart);
    if (kept.length < lines.length || keptCart.length < cart.length) showToast(t.cleared);
    setCount(nextCount);
    setSoldOut(nextSoldOut);
  }
  function arrival(size: number) {
    return variedDates && size % 10 === 5 ? t.later : t.tomorrow;
  }

  function reset() {
    setMethod("buttons");
    setLines([]);
    setCount(4);
    setVariedDates(false);
    setSoldOut(false);
    setShowAllStock(false);
    setListOpen(false);
    setAlerts(new Set());
    setLiked(false);
    setScreen("product");
    setGuideOpen(false);
    setReceipt(null);
    setCart([]);
    setSource("product");
    setOrdered([]);
    setCancelled(false);
    setSpoken("");
    setToast(null);
    setGalleryRun((run) => run + 1);
  }

  const facts = { count, variedDates, soldOut };
  const recommendation = recommend(GUIDE_RULES.shoeGuide, facts);
  const notes = guideNotes(GUIDE_RULES.shoeGuide, facts).map((note) => t[note]);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            t.summary.rows(count / 4),
            showAllStock ? t.summary.allStock : t.summary.lowOnly,
            variedDates ? t.summary.variedDates : t.summary.sameDates,
            soldOut ? t.summary.soldOut : t.summary.inStock,
          ]}
        >
          <SegmentedCondition
            label={t.count}
            options={GUIDE_RULES.shoeGuide.facts.count.map((value) => ({
              value,
              label: t.countLabel(value),
            }))}
            value={count}
            onChange={(value) => updateAvailability(value, soldOut)}
          />
          <SegmentedCondition
            label={t.inventory}
            options={[
              { value: false, label: t.lowOnly },
              { value: true, label: t.allStock },
            ]}
            value={showAllStock}
            onChange={setShowAllStock}
          />
          <CheckboxCondition label={t.delivery} checked={variedDates} onChange={setVariedDates} />
          <CheckboxCondition
            label={t.stock}
            checked={soldOut}
            onChange={(checked) => updateAvailability(count, checked)}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="size-method"
          options={(["buttons", "list"] as const).map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            setListOpen(false);
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          {/* The cart and the order sheet carry the toast too, so stock notices show there. */}
          {(screen === "cart" || screen === "order") && (
            <div className="relative flex w-full max-w-4xl justify-center self-stretch">
              {screen === "cart" && (
                <CartScreen
                  lines={cart.map((line) => ({ ...line, arrival: arrival(line.size) }))}
                  unitPrice={unitPrice}
                  stockOf={stockOf}
                  onQuantity={(size, quantity) =>
                    setCart(cart.map((line) => (line.size === size ? { ...line, quantity } : line)))
                  }
                  onRemove={(size) => setCart(cart.filter((line) => line.size !== size))}
                  onBack={() => {
                    setScreen("product");
                    requestAnimationFrame(() => cartButton.current?.focus());
                  }}
                  onOrder={() => {
                    setSource("cart");
                    setScreen("order");
                  }}
                />
              )}
              {screen === "order" && (
                <OrderSheet
                  lines={(source === "cart" ? cart : lines).map((line) => ({
                    ...line,
                    arrival: arrival(line.size),
                  }))}
                  unitPrice={unitPrice}
                  backLabel={source === "cart" ? t.backToCart : t.backToProduct}
                  onBack={() => {
                    setScreen(source);
                    // The cart focuses its own heading; the product page has the Buy button.
                    if (source === "product")
                      requestAnimationFrame(() => buyButton.current?.focus());
                  }}
                  onPaid={(paid) => {
                    setReceipt(paid);
                    // The order is what was paid for, even if the stock changed while paying.
                    setOrdered(paid.lines);
                    setCancelled(false);
                    if (source === "cart") setCart([]);
                    else setLines([]);
                    setScreen("done");
                  }}
                />
              )}
              <DemoToast toast={toast} />
            </div>
          )}
          {screen === "done" && (
            <OrderDone
              lines={ordered}
              receipt={receipt}
              cancelled={cancelled}
              onDetail={() => setScreen("detail")}
              onContinue={() => {
                setScreen("product");
                requestAnimationFrame(() => productHeading.current?.focus());
              }}
            />
          )}
          {screen === "detail" && receipt && (
            <OrderDetail
              lines={ordered}
              receipt={receipt}
              cancelled={cancelled}
              onBack={() => {
                setScreen("done");
                requestAnimationFrame(() =>
                  document.getElementById("order-detail-button")?.focus(),
                );
              }}
              onCancel={() => setCancelled(true)}
            />
          )}
          <div
            hidden={screen !== "product"}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light md:grid-cols-2"
          >
            <div
              inert={guideOpen}
              className="flex min-h-11 items-center justify-between border-b border-canvas-muted/20 px-4 md:col-span-2 md:px-5"
            >
              <p className="text-body-sm font-semibold tracking-tight">{t.store}</p>
              <button
                ref={cartButton}
                type="button"
                aria-label={t.cartCount(cartPairs)}
                onClick={() => setScreen("cart")}
                className="relative grid size-9 place-items-center rounded-control hover:bg-canvas"
              >
                <CartIcon />
                {cartPairs > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0 grid min-w-4 place-items-center rounded-full bg-canvas-ink px-1 text-micro leading-4 font-semibold text-canvas-raised tabular-nums"
                  >
                    {cartPairs}
                  </span>
                )}
              </button>
            </div>
            <div
              inert={guideOpen}
              className="flex items-center justify-center p-3 pb-0 md:p-5 md:pr-0"
            >
              <ProductGallery key={galleryRun} />
            </div>
            <div inert={guideOpen} className="p-4 md:min-h-80 md:p-6 lg:p-8">
              <header className="border-b border-canvas-muted/25 pb-3 md:pb-5">
                <h2
                  ref={productHeading}
                  tabIndex={-1}
                  className="text-title font-medium outline-none"
                >
                  {t.product}
                </h2>
                <p className="mt-1 text-body-sm text-canvas-muted">
                  {t.color} · {t.shipping}
                </p>
                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-2">
                  <p className="text-headword font-semibold">{t.price(unitPrice)}</p>
                  <span
                    className={`text-caption text-canvas-muted ${showAllStock ? "" : "invisible"}`}
                  >
                    {t.totalStock(total)}
                  </span>
                </div>
              </header>
              <div className="mt-3 flex items-center justify-between gap-2 text-caption">
                <p className="text-canvas-muted">{t.fitReviews(t.fitShare, t.fitCount)}</p>
                <button
                  ref={guideButton}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setGuideOpen(true)}
                  className="flex min-h-9 items-center gap-1 underline underline-offset-2 hover:text-canvas-muted"
                >
                  {t.sizeGuide.open}
                </button>
              </div>
              {method === "buttons" ? (
                <fieldset className="mt-2">
                  <legend className="mb-2 flex w-full justify-between gap-2 text-caption text-canvas-muted">
                    {t.size}
                    <span>{t.fit}</span>
                  </legend>
                  <div ref={sizeButtons} className="grid grid-cols-4 gap-1.5 sm:gap-2">
                    {options.map(({ size, quantity, label, low }) => (
                      <Button
                        variant="quietOnCanvas"
                        key={size}
                        aria-pressed={chosen.has(size)}
                        aria-label={[String(size), label].filter(Boolean).join(" ")}
                        disabled={quantity === 0}
                        onClick={() => toggleSize(size)}
                        className="h-12 flex-col justify-center gap-0 border border-canvas-muted/50 px-0.5 text-body-sm disabled:bg-canvas disabled:opacity-100 aria-pressed:border-canvas-ink aria-pressed:bg-canvas-ink aria-pressed:text-canvas-raised"
                      >
                        <span className={quantity === 0 ? "line-through" : ""}>{size}</span>
                        {label && (
                          <span
                            className={`whitespace-nowrap text-micro ${low && !chosen.has(size) ? "font-medium text-canvas-warning" : ""}`}
                          >
                            {label}
                          </span>
                        )}
                      </Button>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <SizeDropdown
                  options={options}
                  chosen={chosen}
                  open={listOpen}
                  alerts={alerts}
                  arrival={arrival}
                  onOpenChange={setListOpen}
                  onPick={toggleSize}
                  onToggleAlert={toggleAlert}
                />
              )}
              {lines.length === 0 ? (
                <p className="mt-3 grid h-32 place-items-center rounded-control border border-dashed border-canvas-muted/40 px-3 text-center text-caption text-canvas-muted">
                  {t.waiting}
                </p>
              ) : (
                <ul
                  ref={lineList}
                  aria-label={t.orderLines}
                  className="@container mt-3 grid h-32 content-start gap-1.5 overflow-y-auto overscroll-contain"
                >
                  {lines.map(({ size, quantity }) => (
                    <li
                      key={size}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1 rounded-control bg-canvas py-2 pr-1 pl-3 @min-[17.75rem]:flex @min-[17.75rem]:gap-1 sm:@min-[17.75rem]:gap-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-body-sm font-medium whitespace-nowrap">{size} mm</p>
                        <p className="text-micro text-canvas-muted">{arrival(size)}</p>
                      </div>
                      <div className="shrink-0 @max-[17.75rem]:order-3 [&_button]:size-8 [&_input]:h-8 [&_input]:w-9 [&_label]:sr-only [&_label+div]:mt-0">
                        <NumberStepper
                          label={t.lineQuantity(size)}
                          decreaseLabel={t.decrease}
                          increaseLabel={t.increase}
                          min={1}
                          max={stockOf(size)}
                          value={quantity}
                          onChange={(value) => setQuantity(size, value)}
                        />
                      </div>
                      <p className="w-17 shrink-0 text-right text-caption font-semibold whitespace-nowrap tabular-nums @max-[17.75rem]:order-4 @max-[17.75rem]:w-auto @max-[17.75rem]:pr-2 sm:w-18">
                        {t.price(unitPrice * quantity)}
                        <span
                          className={`block text-micro font-normal text-canvas-muted ${quantity < stockOf(size) ? "invisible" : ""}`}
                        >
                          {t.maxQuantity(stockOf(size))}
                        </span>
                      </p>
                      <button
                        type="button"
                        aria-label={t.remove(size)}
                        onClick={() => toggleSize(size)}
                        className="grid size-8 shrink-0 place-items-center justify-self-end rounded-control text-canvas-muted hover:bg-canvas-raised hover:text-canvas-ink @max-[17.75rem]:order-2"
                      >
                        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4">
                          <path d="m4 4 8 8m0-8-8 8" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-canvas-muted/25 pt-3">
                <p className="text-caption text-canvas-muted">{t.totalCount(pairs)}</p>
                <p
                  className="text-headword font-semibold tabular-nums"
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <span className="sr-only">{t.orderTotal} </span>
                  {t.price(unitPrice * pairs)}
                </p>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  aria-pressed={liked}
                  aria-label={t.like}
                  onClick={() => setLiked(!liked)}
                  className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-control text-canvas-ink hover:bg-canvas"
                >
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
                    <path
                      d="M10 16.5s-6.5-3.8-6.5-8.3A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 6.5 2.2c0 4.5-6.5 8.3-6.5 8.3Z"
                      fill={liked ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span className="text-micro tabular-nums">
                    {t.likes(baseLikes + (liked ? 1 : 0))}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => order("cart")}
                  className="inline-flex h-12 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-control border border-canvas-muted/50 bg-canvas-raised px-2 text-body-sm font-medium hover:bg-canvas"
                >
                  <CartIcon className="size-5 shrink-0 max-[360px]:hidden" />
                  {t.cart}
                </button>
                <button
                  ref={buyButton}
                  type="button"
                  onClick={() => order("buy")}
                  className="h-12 min-w-0 flex-1 rounded-control bg-canvas-ink px-2 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85"
                >
                  {t.buy}
                </button>
              </div>
              <p role="status" className="sr-only">
                {spoken}
              </p>
            </div>
            {guideOpen && (
              <SizeGuide
                sizes={options}
                chosen={chosen}
                alerts={alerts}
                onAlert={toggleAlert}
                onPick={(size) => {
                  toggleSize(size);
                  closeGuide();
                }}
                onClose={closeGuide}
              />
            )}
            {screen === "product" && <DemoToast toast={toast} />}
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[recommendation.choose]}
        reason={t[recommendation.reason]}
        note={notes.join(" ") || undefined}
        tradeoffs={GUIDE_RULES.shoeGuide.methods.map((item) => ({
          label: t[item],
          ...t.tradeoffs[item],
        }))}
        relatedSlugs={relatedSlugs}
      />
    </SituationGuide>
  );
}

function CartIcon({ className = "size-5" }: { readonly className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={className}>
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
  );
}
