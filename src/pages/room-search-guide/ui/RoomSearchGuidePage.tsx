import { useEffect, useRef, useState, type ReactNode } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  CheckboxCondition,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

import {
  FEATURES,
  LISTINGS,
  NO_FILTERS,
  RENTS,
  WALKS,
  filterListings,
  type Area,
  type Feature,
  type Filters,
  type Kind,
  type Listing,
} from "@/pages/room-search-guide/model/listings";

type Method = "instant" | "apply" | "preview";
const METHODS: readonly Method[] = ["instant", "apply", "preview"];

/** How long the list takes to load on the slow search. */
export const SLOW_LOAD_MS = 900;

// Catalog entries for what the demo uses: the filter panel, its chips and choices, the empty
// result, the loading placeholders and the listing cards.
const relatedSlugs = [
  "search-filters",
  "filter-chip",
  "segmented-control",
  "no-filter-results",
  "skeleton",
  "card",
];

const sameFilters = (a: Filters, b: Filters) =>
  a.rent === b.rent &&
  a.walk === b.walk &&
  a.features.length === b.features.length &&
  a.features.every((feature) => b.features.includes(feature));

export function RoomSearchGuidePage() {
  const t = useMessages().roomGuide;
  const [slow, setSlow] = useState(false);
  const [few, setFew] = useState(false);
  const [method, setMethod] = useState<Method>("instant");
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [applied, setApplied] = useState<Filters>(NO_FILTERS);
  // What the list shows; it trails `applied` while a slow load is on its way.
  const [shown, setShown] = useState<Filters>(NO_FILTERS);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const area: Area = few ? "few" : "many";
  const results = filterListings(area, shown);
  const previewCount = filterListings(area, draft).length;

  /** Loads the list for these filters; a newer load replaces one still on its way. */
  function load(filters: Filters) {
    setApplied(filters);
    clearTimeout(timer.current);
    if (!slow) {
      setShown(filters);
      setLoading(false);
      return;
    }
    setLoading(true);
    timer.current = setTimeout(() => {
      setShown(filters);
      setLoading(false);
    }, SLOW_LOAD_MS);
  }

  function choose(next: Filters) {
    setDraft(next);
    if (method === "instant") load(next);
  }

  function toggleFeature(feature: Feature) {
    choose({
      ...draft,
      features: draft.features.includes(feature)
        ? draft.features.filter((item) => item !== feature)
        : [...draft.features, feature],
    });
  }

  /** Conditions and methods start the search over. */
  function restart() {
    clearTimeout(timer.current);
    setDraft(NO_FILTERS);
    setApplied(NO_FILTERS);
    setShown(NO_FILTERS);
    setLoading(false);
  }

  function reset() {
    setSlow(false);
    setFew(false);
    setMethod("instant");
    restart();
  }

  const choice: Method = slow ? (few ? "preview" : "apply") : "instant";
  const reason = slow ? (few ? "slowFew" : "slow") : "plain";
  const unapplied = !sameFilters(draft, applied);
  const pill =
    "min-h-9 rounded-full border px-3 text-body-sm aria-pressed:border-canvas-ink aria-pressed:bg-canvas-ink aria-pressed:text-canvas-raised border-canvas-muted/40 hover:border-canvas-ink";

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[slow ? t.summary.slow : t.summary.fast, t.summary[area](LISTINGS[area].length)]}
        >
          <CheckboxCondition
            label={t.slow}
            checked={slow}
            onChange={(checked) => {
              setSlow(checked);
              restart();
            }}
          />
          <CheckboxCondition
            label={t.few}
            checked={few}
            onChange={(checked) => {
              setFew(checked);
              restart();
            }}
          />
        </GuideConditions>
        <MethodTabs
          legend={t.method}
          name="room-method"
          options={METHODS.map((value) => ({ value, label: t[value] }))}
          value={method}
          onChange={(value) => {
            setMethod(value);
            restart();
          }}
          onReset={reset}
        />
        <PreviewStage size="guide">
          <div className="flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
            <header className="flex min-h-12 items-center gap-2 border-b border-canvas-muted/20 px-4">
              <span className="text-body font-semibold">{t.app}</span>
              <span aria-hidden="true" className="text-canvas-muted">
                ·
              </span>
              <span className="text-body-sm">{t.area[area]}</span>
            </header>
            <div className="grid min-h-0 flex-1 md:grid-cols-[16rem_1fr]">
              <section
                aria-labelledby="room-filters"
                className="flex flex-col gap-4 border-b border-canvas-muted/20 p-4 md:overflow-y-auto md:border-r md:border-b-0"
              >
                <div className="flex items-baseline justify-between">
                  <h2 id="room-filters" className="text-body font-semibold">
                    {t.filters}
                  </h2>
                  <button
                    type="button"
                    onClick={() => choose(NO_FILTERS)}
                    className="min-h-9 text-caption text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
                  >
                    {t.clear}
                  </button>
                </div>
                <FilterGroup label={t.rent}>
                  {[null, ...RENTS].map((value) => (
                    <button
                      key={String(value)}
                      type="button"
                      aria-pressed={draft.rent === value}
                      onClick={() => choose({ ...draft, rent: value })}
                      className={pill}
                    >
                      {value === null ? t.any : t.rentOption(value)}
                    </button>
                  ))}
                </FilterGroup>
                <FilterGroup label={t.walk}>
                  {[null, ...WALKS].map((value) => (
                    <button
                      key={String(value)}
                      type="button"
                      aria-pressed={draft.walk === value}
                      onClick={() => choose({ ...draft, walk: value })}
                      className={pill}
                    >
                      {value === null ? t.any : t.walkOption(value)}
                    </button>
                  ))}
                </FilterGroup>
                <FilterGroup label={t.options}>
                  {FEATURES.map((feature) => (
                    <button
                      key={feature}
                      type="button"
                      aria-pressed={draft.features.includes(feature)}
                      onClick={() => toggleFeature(feature)}
                      className={pill}
                    >
                      {t.optionNames[feature]}
                    </button>
                  ))}
                </FilterGroup>
                {method !== "instant" && (
                  <button
                    type="button"
                    onClick={() => load(draft)}
                    disabled={method === "apply" ? !unapplied : previewCount === 0}
                    className="mt-auto min-h-12 rounded-control bg-canvas-ink px-4 text-body-sm font-medium text-canvas-raised hover:bg-canvas-ink/85 disabled:bg-canvas-muted/25 disabled:text-canvas-muted"
                  >
                    {method === "apply"
                      ? t.applyFilters
                      : previewCount === 0
                        ? t.showNone
                        : t.show(previewCount)}
                  </button>
                )}
              </section>
              <section
                aria-labelledby="room-results"
                aria-busy={loading}
                className="min-h-0 p-4 md:overflow-y-auto"
              >
                <h2 id="room-results" className="sr-only">
                  {t.results}
                </h2>
                <p aria-live="polite" className="text-body-sm font-medium">
                  {loading ? t.loading : t.count(results.length)}
                </p>
                {loading ? (
                  <ul aria-hidden="true" className="mt-3 grid gap-3">
                    {[0, 1, 2].map((item) => (
                      <li key={item} className="flex gap-3">
                        <span className="h-20 w-24 shrink-0 animate-pulse rounded-control bg-canvas motion-reduce:animate-none" />
                        <span className="grid flex-1 content-start gap-2 pt-1">
                          <span className="h-4 w-2/3 animate-pulse rounded-control bg-canvas motion-reduce:animate-none" />
                          <span className="h-3 w-1/2 animate-pulse rounded-control bg-canvas motion-reduce:animate-none" />
                          <span className="h-3 w-3/4 animate-pulse rounded-control bg-canvas motion-reduce:animate-none" />
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : results.length === 0 ? (
                  <div className="mt-10 text-center">
                    <p className="text-body-sm font-medium">{t.empty}</p>
                    <p className="mt-1 text-caption text-canvas-muted">{t.emptyHint}</p>
                  </div>
                ) : (
                  <ul aria-label={t.results} className="mt-3 grid gap-3">
                    {results.map((listing) => (
                      <ListingRow
                        key={listing.id}
                        listing={listing}
                        station={t.stations[area][listing.station]!}
                      />
                    ))}
                  </ul>
                )}
              </section>
            </div>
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

function FilterGroup({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label}>
      <p aria-hidden="true" className="text-caption text-canvas-muted">
        {label}
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}

function ListingRow({ listing, station }: { readonly listing: Listing; readonly station: string }) {
  const t = useMessages().roomGuide;
  return (
    <li className="flex gap-3 rounded-control p-1">
      <FloorPlan kind={listing.kind} />
      <div className="min-w-0">
        <p className="text-body-sm font-semibold">{t.price(listing.deposit, listing.rent)}</p>
        <p className="text-caption">{t.kinds[listing.kind]}</p>
        <p className="text-caption text-canvas-muted">
          {t.meta(listing.area, listing.floor, station, listing.walk)}
        </p>
        {listing.features.length > 0 && (
          <p className="mt-1 flex flex-wrap gap-1 text-caption">
            {listing.features.map((feature) => (
              <span key={feature} className="rounded-control bg-canvas px-1.5">
                {t.optionNames[feature]}
              </span>
            ))}
          </p>
        )}
      </div>
    </li>
  );
}

/** A small floor plan for each kind of studio. */
function FloorPlan({ kind }: { readonly kind: Kind }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 80"
      className="h-20 w-24 shrink-0 rounded-control bg-canvas"
    >
      <rect
        x="10"
        y="10"
        width="76"
        height="60"
        fill="none"
        className="stroke-canvas-ink"
        strokeWidth="2"
      />
      {/* Bathroom in the corner and the door gap. */}
      <rect
        x="10"
        y="10"
        width="22"
        height="20"
        fill="none"
        className="stroke-canvas-muted"
        strokeWidth="1.5"
      />
      <path d="M44 70h14" className="stroke-canvas-raised" strokeWidth="3" />
      {kind === "split" && <path d="M54 10v40" className="stroke-canvas-ink" strokeWidth="1.5" />}
      {kind === "loft" && (
        <>
          <path
            d="M10 40h44"
            className="stroke-canvas-ink"
            strokeWidth="1.5"
            strokeDasharray="3 2"
          />
          <path
            d="M60 64l8-8m-4 12l8-8m-4 12l8-8"
            className="stroke-canvas-muted"
            strokeWidth="1.5"
          />
        </>
      )}
      {/* Window. */}
      <path d="M86 30v20" className="stroke-canvas-muted" strokeWidth="4" />
      {/* Bed. */}
      <rect x="62" y="16" width="18" height="26" rx="2" className="fill-canvas-muted/30" />
    </svg>
  );
}
