import { GUIDE_RULES } from "@/entities/flow-guide/model/guideRules";
import { alsoRecommend, recommend } from "@/entities/flow-guide/model/rules";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useMessages } from "@/shared/i18n/messages";
import { keepTabInside } from "@/shared/lib/keyboard";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import {
  CheckboxCondition,
  GuideChoice,
  GuideConditions,
  MethodTabs,
  SegmentedCondition,
  SituationGuide,
} from "@/widgets/situation-guide/ui/SituationGuide";

import {
  DEPOSIT_CAPS,
  FEATURES,
  KINDS,
  LISTINGS,
  NO_FILTERS,
  RENTS,
  SIZES,
  SORTS,
  WALKS,
  filterCount,
  filterListings,
  filtersKey,
  monthlyCost,
  sameFilters,
  sortListings,
  type Area,
  type Feature,
  type Filters,
  type Kind,
  type Listing,
  type Sort,
} from "@/pages/room-search-guide/model/listings";

type Method = (typeof GUIDE_RULES.roomGuide.methods)[number];
const METHODS = GUIDE_RULES.roomGuide.methods;

/** How long the list takes to load on the slow search. */
export const SLOW_LOAD_MS = 900;

// Catalog entries for what the demo uses: the filter panel, its chips and choices, the empty
// result, the loading placeholders and the listing cards.
const relatedSlugs = GUIDE_RULES.roomGuide.related;

type View = "list" | "map";
const VIEWS: readonly View[] = ["list", "map"];

/** What renters look at first, which decides whether to suggest the list or the map. */
type Pick = "terms" | "place";
const PICKS: readonly Pick[] = ["terms", "place"];
/** Where each neighborhood's stations sit on the map, in % of its width and height. */
const STATION_SPOTS: Record<Area, readonly { x: number; y: number }[]> = {
  many: [
    { x: 30, y: 36 },
    { x: 68, y: 58 },
  ],
  few: [{ x: 50, y: 46 }],
};

/** A listing's spot on the map: around its station, farther out the longer the walk. */
function spotOf(listing: Listing, area: Area) {
  const station = STATION_SPOTS[area][listing.station]!;
  const angle = listing.id * 2.4;
  const radius = 3 + listing.walk * 2;
  return {
    x: Math.max(7, Math.min(93, station.x + radius * Math.cos(angle))),
    y: Math.max(9, Math.min(80, station.y + radius * 0.75 * Math.sin(angle))),
  };
}

/** The zoom steps the map moves through, and how far it can be dragged past its edge, in %. */
const ZOOMS = [1, 1.5, 2.25, 3.4] as const;
const SLACK = 15;

interface Camera {
  readonly zoom: number;
  /** How far the map is moved from the middle, in % of its width and height. */
  readonly x: number;
  readonly y: number;
}

const START_CAMERA: Camera = { zoom: 0, x: 0, y: 0 };

/** Keeps the map from being dragged out of the frame. */
function clampCamera(camera: Camera): Camera {
  const limit = 50 * (ZOOMS[camera.zoom]! - 1) + SLACK;
  return {
    zoom: camera.zoom,
    x: Math.max(-limit, Math.min(limit, camera.x)),
    y: Math.max(-limit, Math.min(limit, camera.y)),
  };
}

/** Where a spot on the map lands in the frame, in %, for this zoom and drag. */
const project = (spot: { x: number; y: number }, camera: Camera) => ({
  x: 50 + camera.x + ZOOMS[camera.zoom]! * (spot.x - 50),
  y: 50 + camera.y + ZOOMS[camera.zoom]! * (spot.y - 50),
});

/**
 * How close two markers may sit on screen before they merge into one: a price marker's width
 * and height with a little room, in px, and the same in % of a desktop-sized map until the
 * map has been measured.
 */
const MARKER_BOX = { x: 60, y: 36 };
const CLUSTER_GAP = { x: 11, y: 8 };

/**
 * Listings close together on the map share one marker with their count, as map apps do: each
 * group starts from one listing and takes in the markers that would overlap it on screen (not
 * the ones near those, which would chain a whole neighborhood into one). Zooming in splits the
 * groups, since the same ground spreads over more screen.
 */
function clusterListings(
  listings: readonly Listing[],
  area: Area,
  zoom = 0,
  gap: { readonly x: number; readonly y: number } = CLUSTER_GAP,
) {
  const scale = ZOOMS[zoom]!;
  const near = (a: Listing, b: Listing) => {
    const one = spotOf(a, area);
    const two = spotOf(b, area);
    return Math.abs(one.x - two.x) * scale < gap.x && Math.abs(one.y - two.y) * scale < gap.y;
  };
  const left = [...listings];
  const groups: Listing[][] = [];
  while (left.length) {
    const group = [left.shift()!];
    for (let other = left.length - 1; other >= 0; other--) {
      if (near(group[0]!, left[other]!)) group.push(...left.splice(other, 1));
    }
    groups.push(group);
  }
  return groups.map((members) => {
    const spots = members.map((listing) => spotOf(listing, area));
    const xs = spots.map((spot) => spot.x);
    const ys = spots.map((spot) => spot.y);
    return {
      key: `${zoom}:${Math.min(...members.map((listing) => listing.id))}`,
      members,
      x: xs.reduce((sum, x) => sum + x, 0) / xs.length,
      y: ys.reduce((sum, y) => sum + y, 0) / ys.length,
      box: {
        left: Math.min(...xs),
        right: Math.max(...xs),
        top: Math.min(...ys),
        bottom: Math.max(...ys),
      },
    };
  });
}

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
  // The listing opened from the list, and the ones saved with the heart.
  const [opened, setOpened] = useState<number | null>(null);
  const [liked, setLiked] = useState<ReadonlySet<number>>(new Set());
  const [asked, setAsked] = useState<ReadonlySet<number>>(new Set());
  const [view, setView] = useState<View>("list");
  const [pick, setPick] = useState<Pick>("terms");
  // The map marker picked, whose listings show in the sheet under the map.
  const [picked, setPicked] = useState<string | null>(null);
  // Whether the list and the map show only the saved rooms; switching views keeps it.
  const [savedOnly, setSavedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recommended");
  // The sets of conditions saved for new-listing alerts.
  const [alerts, setAlerts] = useState<ReadonlySet<string>>(new Set());
  // On a phone the filters fold away above the results, as room apps keep them behind a button.
  const [filtersOpen, setFiltersOpen] = useState(false);

  // What the results say to screen readers besides the count, such as a room leaving the list.
  const [notice, setNotice] = useState("");
  const resultsRef = useRef<HTMLElement>(null);

  /**
   * Saves a room or takes it off. With only saved rooms showing, taking one off removes its row,
   * so the focus moves on to the next heart in the same list (or the one before), and failing
   * that to what is left: the button to show every room, or the map.
   */
  function toggleLike(id: number, button?: HTMLElement) {
    const next = new Set(liked);
    const removing = next.has(id);
    if (removing) next.delete(id);
    else next.add(id);
    setLiked(next);
    setNotice(removing ? t.unsaved : t.saved);
    if (!button || !removing || !savedOnly) return;
    const hearts = [...(button.closest("ul")?.querySelectorAll<HTMLElement>("[data-like]") ?? [])];
    const at = hearts.indexOf(button);
    const after = [hearts[at + 1], hearts[at - 1]].map((heart) => heart?.dataset.like);
    requestAnimationFrame(() => {
      if (button.isConnected) return;
      const scope = resultsRef.current;
      const target =
        after
          .map((like) => (like ? scope?.querySelector<HTMLElement>(`[data-like="${like}"]`) : null))
          .find(Boolean) ?? scope?.querySelector<HTMLElement>("#room-show-all, [data-map-frame]");
      target?.focus();
    });
  }

  /** Brings the first room into view after the order or the rooms shown change. */
  function toTop() {
    const section = resultsRef.current;
    if (!section) return;
    section.scrollTop = 0;
    const outer = section.parentElement;
    if (!outer) return;
    const above = section.getBoundingClientRect().top - outer.getBoundingClientRect().top;
    if (above < 0) outer.scrollTop += above;
  }

  function showSavedOnly(on: boolean) {
    setSavedOnly(on);
    setPicked(null);
    setNotice("");
    toTop();
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  const area: Area = few ? "few" : "many";
  const results = filterListings(area, shown);
  const visible = sortListings(
    savedOnly ? results.filter((listing) => liked.has(listing.id)) : results,
    sort,
  );
  const previewCount = filterListings(area, draft).length;

  /** Loads the list for these filters; a newer load replaces one still on its way. */
  function load(filters: Filters) {
    setApplied(filters);
    toTop();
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
    choose({ ...draft, features: toggled(draft.features, feature) });
  }

  function toggleKind(kind: Kind) {
    choose({ ...draft, kinds: toggled(draft.kinds, kind) });
  }

  /**
   * The conditions the list shows now, one chip each with a button that takes it off. Taking
   * one off searches again at once, whichever way the filters apply, as room apps do.
   */
  const chips: readonly { id: string; label: string; without: (filters: Filters) => Filters }[] = [
    ...applied.kinds.map((kind) => ({
      id: `kind-${kind}`,
      label: t.kinds[kind],
      without: (filters: Filters) => ({
        ...filters,
        kinds: filters.kinds.filter((k) => k !== kind),
      }),
    })),
    ...(applied.deposit === null
      ? []
      : [
          {
            id: "deposit",
            label: `${t.deposit} ${t.capOption(applied.deposit)}`,
            without: (filters: Filters) => ({ ...filters, deposit: null }),
          },
        ]),
    ...(applied.rent === null
      ? []
      : [
          {
            id: "rent",
            label: `${applied.withFee ? t.rentWithFee : t.rent} ${t.capOption(applied.rent)}`,
            without: (filters: Filters) => ({ ...filters, rent: null, withFee: false }),
          },
        ]),
    ...(applied.size === null
      ? []
      : [
          {
            id: "size",
            label: t.sizeOption(applied.size),
            without: (filters: Filters) => ({ ...filters, size: null }),
          },
        ]),
    ...(applied.walk === null
      ? []
      : [
          {
            id: "walk",
            label: `${t.walk} ${t.walkOption(applied.walk)}`,
            without: (filters: Filters) => ({ ...filters, walk: null }),
          },
        ]),
    ...(applied.moveInNow
      ? [
          {
            id: "move-in",
            label: t.moveIn.now,
            without: (filters: Filters) => ({ ...filters, moveInNow: false }),
          },
        ]
      : []),
    ...applied.features.map((feature) => ({
      id: `feature-${feature}`,
      label: t.optionNames[feature],
      without: (filters: Filters) => ({
        ...filters,
        features: filters.features.filter((item) => item !== feature),
      }),
    })),
  ];

  /** Takes one condition off what is shown and what is being chosen, and searches again. */
  function removeChip(chip: (typeof chips)[number], index: number) {
    setDraft(chip.without(draft));
    load(chip.without(applied));
    setNotice(t.removed(chip.label));
    // The focus moves on to the chip that takes this one's place, or to the filter title.
    const next = chips[index + 1] ?? chips[index - 1];
    requestAnimationFrame(() =>
      (next
        ? document.getElementById(`room-chip-${next.id}`)
        : document.getElementById("room-filters")
      )?.focus(),
    );
  }

  /**
   * When nothing matches, the conditions whose removal brings rooms back, most rooms first, as
   * search pages suggest what to loosen instead of leaving the renter to guess.
   */
  const loosen =
    results.length === 0
      ? chips
          .map((chip, index) => ({
            chip,
            index,
            found: filterListings(area, chip.without(applied)).length,
          }))
          .filter(({ found }) => found > 0)
          .toSorted((a, b) => b.found - a.found)
          .slice(0, 2)
      : [];

  /** Clears every condition from the empty result and searches again. */
  function clearAll() {
    setDraft(NO_FILTERS);
    load(NO_FILTERS);
    setNotice(t.cleared);
  }

  // An alert is for these filters in this neighbourhood; the other neighbourhood keeps its own.
  const alertKey = `${area}:${filtersKey(applied)}`;
  const alerted = alerts.has(alertKey);
  function toggleAlert() {
    const next = new Set(alerts);
    if (alerted) next.delete(alertKey);
    else next.add(alertKey);
    setAlerts(next);
    setNotice(alerted ? t.alertOff : t.alertOn);
  }

  /** Conditions and methods start the search over. */
  function restart() {
    clearTimeout(timer.current);
    setDraft(NO_FILTERS);
    setApplied(NO_FILTERS);
    setShown(NO_FILTERS);
    setLoading(false);
    setOpened(null);
    setPicked(null);
    toTop();
  }

  function reset() {
    setSlow(false);
    setFew(false);
    setMethod("instant");
    setView("list");
    setPick("terms");
    setLiked(new Set());
    setAsked(new Set());
    setSavedOnly(false);
    setSort("recommended");
    setAlerts(new Set());
    setFiltersOpen(false);
    setNotice("");
    restart();
  }
  const unapplied = !sameFilters(draft, applied);
  const pill =
    "min-h-9 rounded-full border px-3 text-body-sm aria-pressed:border-canvas-ink aria-pressed:bg-canvas-ink aria-pressed:text-canvas-raised border-canvas-muted/40 hover:border-canvas-ink";

  const facts = { slow, few, pick };
  const recommendation = recommend(GUIDE_RULES.roomGuide, facts);
  const viewChoice = alsoRecommend(GUIDE_RULES.roomGuide, facts);

  return (
    <SituationGuide entry={t.entry} title={t.title} steps={t.steps}>
      <section aria-label={t.method} className="mt-8">
        <p className="text-body text-graphite">{t.intro}</p>
        <GuideConditions
          legend={t.conditions}
          summary={[
            slow ? t.summary.slow : t.summary.fast,
            t.summary[area](LISTINGS[area].length),
            t.summary.picks[pick],
          ]}
        >
          <SegmentedCondition
            label={t.pick}
            options={PICKS.map((value) => ({ value, label: t.picks[value] }))}
            value={pick}
            onChange={setPick}
          />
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
          {opened !== null && (
            <RoomDetail
              listing={LISTINGS[area].find((listing) => listing.id === opened)!}
              station={
                t.stations[area][LISTINGS[area].find((listing) => listing.id === opened)!.station]!
              }
              liked={liked.has(opened)}
              asked={asked.has(opened)}
              onLike={() => toggleLike(opened)}
              onAsk={() => setAsked(new Set([...asked, opened]))}
              onBack={() => {
                const id = opened;
                setOpened(null);
                // Back on the list, the row that was opened takes the focus again; if it left the
                // list (taken off while only saved rooms show), the results do.
                requestAnimationFrame(() =>
                  (
                    document.getElementById(`room-${id}`) ?? document.getElementById("room-results")
                  )?.focus(),
                );
              }}
            />
          )}
          <div
            hidden={opened !== null}
            className="flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light"
          >
            <header className="flex min-h-12 items-center gap-2 border-b border-canvas-muted/20 px-4">
              <span className="text-body font-semibold">{t.app}</span>
              <span aria-hidden="true" className="text-canvas-muted">
                ·
              </span>
              <span className="text-body-sm">{t.area[area]}</span>
              <span className="ml-auto flex items-center gap-1 text-caption text-canvas-muted">
                <HeartIcon filled={liked.size > 0} />
                {t.likedCount(liked.size)}
              </span>
            </header>
            <div className="grid min-h-0 flex-1 max-md:content-start max-md:overflow-y-auto md:grid-cols-[16rem_minmax(0,1fr)]">
              <section
                aria-label={t.filters}
                className="flex min-w-0 flex-col gap-4 border-b border-canvas-muted/20 p-4 md:overflow-y-auto md:border-r md:border-b-0"
              >
                <div className="flex items-center gap-2">
                  <h2
                    id="room-filters"
                    tabIndex={-1}
                    className="flex items-center gap-1.5 text-body font-semibold outline-none"
                  >
                    {t.filters}{" "}
                    {filterCount(draft) > 0 && (
                      <span className="grid h-5 min-w-5 place-items-center rounded-full bg-canvas-ink px-1.5 text-caption text-canvas-raised">
                        <span aria-hidden="true">{filterCount(draft)}</span>
                        <span className="sr-only">{t.filterCount(filterCount(draft))}</span>
                      </span>
                    )}
                  </h2>
                  <button
                    type="button"
                    onClick={() => choose(NO_FILTERS)}
                    className="ml-auto min-h-9 text-caption text-canvas-muted underline underline-offset-2 hover:text-canvas-ink"
                  >
                    {t.clear}
                  </button>
                  <button
                    type="button"
                    aria-expanded={filtersOpen}
                    aria-controls="room-filter-body"
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    className="flex min-h-9 items-center gap-1 rounded-control border border-canvas-muted/40 px-2.5 text-caption md:hidden"
                  >
                    {filtersOpen ? t.hideFilters : t.showFilters}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      className={`size-3.5 transition-transform motion-reduce:transition-none ${filtersOpen ? "rotate-180" : ""}`}
                    >
                      <path
                        d="m5 7.5 5 5 5-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                    </svg>
                  </button>
                </div>
                <div
                  id="room-filter-body"
                  className={`flex flex-1 flex-col gap-4 ${filtersOpen ? "" : "max-md:hidden"}`}
                >
                  <FilterGroup label={t.kind}>
                    {KINDS.map((kind) => (
                      <button
                        key={kind}
                        type="button"
                        aria-pressed={draft.kinds.includes(kind)}
                        onClick={() => toggleKind(kind)}
                        className={pill}
                      >
                        {t.kindShort[kind]}
                      </button>
                    ))}
                  </FilterGroup>
                  <FilterGroup label={t.deposit}>
                    {[null, ...DEPOSIT_CAPS].map((value) => (
                      <button
                        key={String(value)}
                        type="button"
                        aria-pressed={draft.deposit === value}
                        onClick={() => choose({ ...draft, deposit: value })}
                        className={pill}
                      >
                        {value === null ? t.any : t.capOption(value)}
                      </button>
                    ))}
                  </FilterGroup>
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
                    <label className="flex min-h-9 w-full items-center gap-2 text-body-sm">
                      <input
                        type="checkbox"
                        checked={draft.withFee}
                        disabled={draft.rent === null}
                        onChange={() => choose({ ...draft, withFee: !draft.withFee })}
                        className="size-4 accent-canvas-ink"
                      />
                      <span className={draft.rent === null ? "text-canvas-muted" : ""}>
                        {t.withFee}
                      </span>
                    </label>
                  </FilterGroup>
                  <FilterGroup label={t.size}>
                    {[null, ...SIZES].map((value) => (
                      <button
                        key={String(value)}
                        type="button"
                        aria-pressed={draft.size === value}
                        onClick={() => choose({ ...draft, size: value })}
                        className={pill}
                      >
                        {value === null ? t.any : t.sizeOption(value)}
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
                  <FilterGroup label={t.moveInLabel}>
                    <button
                      type="button"
                      aria-pressed={draft.moveInNow}
                      onClick={() => choose({ ...draft, moveInNow: !draft.moveInNow })}
                      className={pill}
                    >
                      {t.moveIn.now}
                    </button>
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
                      onClick={() => {
                        load(draft);
                        // On a phone the panel folds and the results it asked for come into view.
                        setFiltersOpen(false);
                      }}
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
                </div>
              </section>
              <section
                ref={resultsRef}
                aria-labelledby="room-results"
                aria-busy={loading}
                className="flex min-h-0 min-w-0 flex-col p-4 md:overflow-y-auto"
              >
                <h2 id="room-results" tabIndex={-1} className="sr-only">
                  {t.results}
                </h2>
                <p role="status" className="sr-only">
                  {notice}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <p aria-live="polite" className="text-body-sm font-medium whitespace-nowrap">
                    {loading
                      ? t.loading
                      : savedOnly
                        ? t.savedCount(visible.length)
                        : t.count(results.length)}
                  </p>
                  {view === "list" && (
                    <button
                      type="button"
                      aria-pressed={savedOnly}
                      onClick={() => showSavedOnly(!savedOnly)}
                      className="ml-auto flex min-h-8 shrink-0 items-center gap-1 rounded-full border border-canvas-muted/40 px-2.5 text-caption whitespace-nowrap text-canvas-muted hover:text-canvas-ink aria-pressed:border-canvas-danger aria-pressed:bg-canvas-danger aria-pressed:text-canvas-raised"
                    >
                      <HeartIcon filled={savedOnly} className="size-3.5" />
                      {t.savedChip}
                    </button>
                  )}
                  <div
                    role="group"
                    aria-label={t.viewLabel}
                    className="flex shrink-0 rounded-control bg-canvas p-0.5 text-caption whitespace-nowrap"
                  >
                    {VIEWS.map((item) => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={view === item}
                        onClick={() => {
                          setView(item);
                          setPicked(null);
                        }}
                        className="min-h-8 rounded-control px-3 text-canvas-muted aria-pressed:bg-canvas-raised aria-pressed:font-semibold aria-pressed:text-canvas-ink aria-pressed:shadow-sm"
                      >
                        {t.views[item]}
                      </button>
                    ))}
                  </div>
                </div>
                {chips.length > 0 && (
                  <div className="-mx-4 mt-2 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 md:flex-wrap md:overflow-visible">
                    <ul
                      aria-label={t.appliedFilters}
                      className="flex shrink-0 gap-1.5 md:shrink md:flex-wrap"
                    >
                      {chips.map((chip, index) => (
                        <li key={chip.id}>
                          <button
                            id={`room-chip-${chip.id}`}
                            type="button"
                            aria-label={t.removeFilter(chip.label)}
                            onClick={() => removeChip(chip, index)}
                            className="flex min-h-8 items-center gap-1 rounded-full bg-canvas pr-2 pl-3 text-caption whitespace-nowrap hover:bg-canvas-muted/20"
                          >
                            {chip.label}
                            <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5">
                              <path
                                d="m6 6 8 8M14 6l-8 8"
                                stroke="currentColor"
                                strokeWidth="1.8"
                              />
                            </svg>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      aria-pressed={alerted}
                      onClick={toggleAlert}
                      className="flex min-h-8 shrink-0 items-center gap-1 rounded-full border border-canvas-muted/40 px-3 text-caption whitespace-nowrap text-canvas-ink hover:bg-canvas aria-pressed:border-canvas-bank aria-pressed:text-canvas-bank"
                    >
                      <BellIcon filled={alerted} />
                      {t.alert}
                    </button>
                  </div>
                )}
                {view === "map" ? (
                  <RoomMap
                    area={area}
                    listings={results}
                    loading={loading}
                    picked={picked}
                    onPick={setPicked}
                    liked={liked}
                    savedOnly={savedOnly}
                    onSavedOnly={showSavedOnly}
                    renderRow={(listing) => (
                      <ListingRow
                        key={listing.id}
                        listing={listing}
                        station={t.stations[area][listing.station]!}
                        liked={liked.has(listing.id)}
                        onOpen={() => setOpened(listing.id)}
                        onLike={(button) => toggleLike(listing.id, button)}
                      />
                    )}
                  />
                ) : (
                  <>
                    {/* The sort stays put while the list loads or is empty, so nothing jumps. */}
                    <label className="mt-2 flex items-center justify-end">
                      <span className="sr-only">{t.sortLabel}</span>
                      <select
                        value={sort}
                        disabled={loading || visible.length < 2}
                        onChange={(event) => {
                          setSort(event.target.value as Sort);
                          toTop();
                        }}
                        className="min-h-9 rounded-control bg-transparent px-1 text-caption text-canvas-ink hover:bg-canvas disabled:text-canvas-muted disabled:hover:bg-transparent"
                      >
                        {SORTS.map((item) => (
                          <option key={item} value={item}>
                            {t.sorts[item]}
                          </option>
                        ))}
                      </select>
                    </label>
                    {loading ? (
                      <ul aria-hidden="true" className="mt-1 grid gap-3">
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
                      <div className="mt-8 grid justify-items-center gap-1 text-center">
                        <p className="text-body-sm font-medium">{t.empty}</p>
                        <p className="text-caption text-canvas-muted">
                          {loosen.length > 0 ? t.loosenHint : t.emptyHint}
                        </p>
                        {loosen.length > 0 && (
                          <ul aria-label={t.loosenLabel} className="mt-2 grid gap-1.5">
                            {loosen.map(({ chip, index, found }) => (
                              <li key={chip.id}>
                                <button
                                  type="button"
                                  onClick={() => removeChip(chip, index)}
                                  className="min-h-10 rounded-control bg-canvas px-4 text-body-sm hover:bg-canvas-muted/20"
                                >
                                  {t.loosen(chip.label, found)}
                                </button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <button
                          type="button"
                          onClick={clearAll}
                          className="mt-2 min-h-10 rounded-control border border-canvas-muted/40 px-4 text-body-sm hover:bg-canvas"
                        >
                          {t.clearAll}
                        </button>
                      </div>
                    ) : visible.length === 0 ? (
                      <div className="mt-8 grid justify-items-center gap-1 text-center">
                        <p className="text-body-sm font-medium">{t.noneSaved}</p>
                        <p className="text-caption text-canvas-muted">{t.savedHint}</p>
                        <button
                          id="room-show-all"
                          type="button"
                          onClick={() => showSavedOnly(false)}
                          className="mt-2 min-h-10 rounded-control border border-canvas-muted/40 px-4 text-body-sm hover:bg-canvas"
                        >
                          {t.showAll}
                        </button>
                      </div>
                    ) : (
                      <ul aria-label={t.results} className="mt-1 grid gap-3">
                        {visible.map((listing) => (
                          <ListingRow
                            showCost={sort === "cost"}
                            key={listing.id}
                            listing={listing}
                            station={t.stations[area][listing.station]!}
                            liked={liked.has(listing.id)}
                            onOpen={() => setOpened(listing.id)}
                            onLike={(button) => toggleLike(listing.id, button)}
                          />
                        ))}
                      </ul>
                    )}
                  </>
                )}
              </section>
            </div>
          </div>
        </PreviewStage>
      </section>
      <GuideChoice
        choice={t[recommendation.choose]}
        reason={t.reasons[recommendation.reason]}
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

/**
 * The listings on a map of the neighborhood, with a sheet for the marker picked. The map drags
 * with a finger or the mouse, zooms with the buttons, the wheel or two fingers, and moves with
 * the arrow keys and + and - when it has the focus.
 */
function RoomMap({
  area,
  listings: all,
  loading,
  picked,
  onPick,
  liked,
  savedOnly,
  onSavedOnly,
  renderRow,
}: {
  readonly liked: ReadonlySet<number>;
  readonly savedOnly: boolean;
  readonly onSavedOnly: (on: boolean) => void;
  readonly area: Area;
  readonly listings: readonly Listing[];
  readonly loading: boolean;
  readonly picked: string | null;
  readonly onPick: (key: string | null) => void;
  readonly renderRow: (listing: Listing) => ReactNode;
}) {
  const t = useMessages().roomGuide;
  const frame = useRef<HTMLDivElement>(null);
  const listings = savedOnly ? all.filter((listing) => liked.has(listing.id)) : all;
  const [camera, setCamera] = useState<Camera>(START_CAMERA);
  const [dragging, setDragging] = useState(false);
  // The fingers or mouse on the map, and the camera and positions when the gesture began.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    camera: Camera;
    x: number;
    y: number;
    distance: number;
    moved: boolean;
  } | null>(null);
  const scale = ZOOMS[camera.zoom]!;
  // The gap that keeps markers apart, in % of this map as it is drawn now.
  const [gap, setGap] = useState(CLUSTER_GAP);
  useEffect(() => {
    const element = frame.current!;
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry!.contentRect;
      if (width && height) {
        setGap({ x: (MARKER_BOX.x / width) * 100, y: (MARKER_BOX.y / height) * 100 });
      }
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const clusters = clusterListings(listings, area, camera.zoom, gap).map((cluster) => ({
    ...cluster,
    screen: project(cluster, camera),
  }));
  const open = clusters.find((cluster) => cluster.key === picked);
  // The group each listing sits in now, for drawing a listing inside its group's marker.
  const groupOf = new Map(
    clusters.flatMap((cluster) => cluster.members.map((listing) => [listing.id, cluster] as const)),
  );
  const maxZoom = ZOOMS.length - 1;
  const inView = listings.filter((listing) => {
    const spot = project(spotOf(listing, area), camera);
    return spot.x >= 0 && spot.x <= 100 && spot.y >= 0 && spot.y <= 100;
  }).length;

  /**
   * Pressing a group zooms in until its listings fit on screen, centred on them, and they spread
   * out of the group to their own spots. At the closest zoom a group that is still one marker
   * (rooms in the same building) opens its list instead.
   */
  function openCluster(cluster: (typeof clusters)[number]) {
    if (camera.zoom === maxZoom) {
      onPick(picked === cluster.key ? null : cluster.key);
      return;
    }
    const { box } = cluster;
    const fits = ZOOMS.findLastIndex(
      (zoom) => (box.right - box.left) * zoom <= 70 && (box.bottom - box.top) * zoom <= 60,
    );
    const zoom = Math.max(camera.zoom + 1, Math.min(maxZoom, fits));
    const scaleTo = ZOOMS[zoom]!;
    setCamera(
      clampCamera({
        zoom,
        x: -scaleTo * ((box.left + box.right) / 2 - 50),
        y: -scaleTo * ((box.top + box.bottom) / 2 - 50),
      }),
    );
    onPick(null);
    // The group's marker goes away, so the focus moves to the first of its listings.
    const first = cluster.members[0]!.id;
    requestAnimationFrame(() =>
      frame.current
        ?.querySelector<HTMLButtonElement>(`[data-listings~="${first}"]:not([disabled])`)
        ?.focus(),
    );
  }

  /** Closes the sheet, and the marker that opened it takes the focus back. */
  function closeSheet() {
    const first = open?.members[0]?.id;
    onPick(null);
    requestAnimationFrame(() =>
      (
        frame.current?.querySelector<HTMLElement>(`[data-listings~="${first}"]:not([disabled])`) ??
        frame.current
      )?.focus(),
    );
  }

  /** Zooms one step in or out, keeping the point at `at` (in % of the frame) where it is. */
  function zoomBy(step: number, at = { x: 50, y: 50 }) {
    setCamera((current) => {
      const zoom = Math.max(0, Math.min(ZOOMS.length - 1, current.zoom + step));
      if (zoom === current.zoom) return current;
      const ratio = ZOOMS[zoom]! / ZOOMS[current.zoom]!;
      return clampCamera({
        zoom,
        x: at.x - 50 - ratio * (at.x - 50 - current.x),
        y: at.y - 50 - ratio * (at.y - 50 - current.y),
      });
    });
    onPick(null);
  }

  const toFrame = (clientX: number, clientY: number) => {
    const box = frame.current!.getBoundingClientRect();
    return {
      x: ((clientX - box.left) / (box.width || 1)) * 100,
      y: ((clientY - box.top) / (box.height || 1)) * 100,
    };
  };

  // The wheel zooms the map instead of scrolling the page, so it needs a listener that can stop
  // the page from scrolling.
  // When the wheel last zoomed, kept across renders so a zoom waits 250 ms for the next.
  const lastWheel = useRef(0);
  useEffect(() => {
    const element = frame.current!;
    function onWheel(event: WheelEvent) {
      // Over the open sheet the wheel scrolls its list, as it would anywhere else.
      if ((event.target as Element).closest("[data-map-sheet]")) return;
      event.preventDefault();
      if (event.timeStamp - lastWheel.current < 250) return;
      lastWheel.current = event.timeStamp;
      zoomBy(event.deltaY < 0 ? 1 : -1, toFrame(event.clientX, event.clientY));
    }
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  });

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    // Markers, the zoom buttons and the sheet keep their own taps; the rest of the map drags.
    const hit = (event.target as HTMLElement).closest("button, [data-map-sheet]");
    if (hit && event.currentTarget.contains(hit)) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, toFrame(event.clientX, event.clientY));
    const points = [...pointers.current.values()];
    const middle = {
      x: points.reduce((sum, point) => sum + point.x, 0) / points.length,
      y: points.reduce((sum, point) => sum + point.y, 0) / points.length,
    };
    gesture.current = {
      camera,
      ...middle,
      distance:
        points.length === 2
          ? Math.hypot(points[0]!.x - points[1]!.x, points[0]!.y - points[1]!.y)
          : 0,
      moved: gesture.current?.moved ?? false,
    };
    setDragging(true);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || !pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, toFrame(event.clientX, event.clientY));
    const points = [...pointers.current.values()];
    if (points.length === 2 && start.distance > 0) {
      // Two fingers: spreading them past a third of the start distance takes one zoom step.
      const distance = Math.hypot(points[0]!.x - points[1]!.x, points[0]!.y - points[1]!.y);
      const step = distance > start.distance * 1.35 ? 1 : distance < start.distance / 1.35 ? -1 : 0;
      if (step && ZOOMS[start.camera.zoom + step]) {
        gesture.current = {
          ...start,
          camera: { ...start.camera, zoom: start.camera.zoom + step },
          distance,
          moved: true,
        };
        zoomBy(step, { x: start.x, y: start.y });
      }
      return;
    }
    const point = points[0]!;
    const dx = point.x - start.x;
    const dy = point.y - start.y;
    if (Math.hypot(dx, dy) > 1) start.moved = true;
    setCamera(
      clampCamera({ zoom: start.camera.zoom, x: start.camera.x + dx, y: start.camera.y + dy }),
    );
  }

  function onPointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!pointers.current.delete(event.pointerId)) return;
    if (pointers.current.size > 0) {
      // One finger stays after a pinch: it drags on from where it is now.
      const [point] = pointers.current.values();
      gesture.current = { camera, x: point!.x, y: point!.y, distance: 0, moved: true };
      return;
    }
    // A tap on the map, not a drag, puts the sheet away.
    if (!gesture.current?.moved) onPick(null);
    gesture.current = null;
    setDragging(false);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [10, 0],
      ArrowRight: [-10, 0],
      ArrowUp: [0, 10],
      ArrowDown: [0, -10],
    };
    if (moves[event.key]) {
      event.preventDefault();
      const [dx, dy] = moves[event.key]!;
      setCamera((current) => clampCamera({ ...current, x: current.x + dx, y: current.y + dy }));
    } else if (event.key === "+" || event.key === "=") zoomBy(1);
    else if (event.key === "-") zoomBy(-1);
  }

  return (
    <div
      ref={frame}
      role="group"
      aria-roledescription={t.mapRole}
      aria-label={t.mapArea(t.area[area])}
      tabIndex={0}
      data-map-frame
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative mt-3 h-88 shrink-0 touch-none overflow-hidden rounded-control bg-canvas select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-canvas-ink md:h-auto md:min-h-88 md:flex-1 ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-0 origin-center ${dragging ? "" : "transition-transform duration-300 motion-reduce:transition-none"}`}
        style={{ transform: `translate(${camera.x}%, ${camera.y}%) scale(${scale})` }}
      >
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full">
          <path
            d="M-60 86 C 25 80, 55 94, 160 84 L 160 160 L -60 160 Z"
            className="fill-canvas-bank/15"
          />
          <rect x="76" y="8" width="18" height="18" rx="2" className="fill-canvas-office/15" />
          <rect x="6" y="62" width="14" height="12" rx="2" className="fill-canvas-office/15" />
          {[
            "M-60 46 L 160 50",
            "M-60 70 L 160 66",
            "M24 -60 L 34 160",
            "M60 -60 L 72 160",
            "M-60 20 L 160 28",
            "M86 -60 L 90 160",
            "M44 -60 L 48 46",
            "M0 34 L 24 36",
          ].map((road, index) => (
            <path
              key={road}
              d={road}
              fill="none"
              strokeWidth={index < 6 ? 5 : 2.5}
              vectorEffect="non-scaling-stroke"
              className="stroke-canvas-raised"
            />
          ))}
        </svg>
      </div>
      {STATION_SPOTS[area].map((spot, index) => {
        const screen = project(spot, camera);
        return (
          <span
            key={index}
            aria-hidden="true"
            className="pointer-events-none absolute flex -translate-x-1/2 translate-y-2 items-center gap-1 text-micro font-semibold whitespace-nowrap text-canvas-office"
            style={{ left: `${screen.x}%`, top: `${screen.y}%` }}
          >
            <span className="size-2 rounded-full bg-canvas-office" />
            {t.stations[area][index]}
          </span>
        );
      })}
      <ul aria-label={t.mapLabel} className={loading ? "opacity-40" : ""}>
        {clusters
          .filter((cluster) => cluster.members.length > 1)
          .map((cluster) => (
            <li key={cluster.key}>
              <button
                type="button"
                data-listings={cluster.members.map((listing) => listing.id).join(" ")}
                aria-pressed={camera.zoom === maxZoom ? picked === cluster.key : undefined}
                aria-label={(camera.zoom === maxZoom ? t.clusterList : t.clusterLabel)(
                  cluster.members.length,
                  cluster.members.filter((listing) => liked.has(listing.id)).length,
                )}
                onClick={() => openCluster(cluster)}
                style={{ left: `${cluster.screen.x}%`, top: `${cluster.screen.y}%` }}
                className={`absolute z-10 grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-canvas-bank font-semibold text-canvas-raised shadow-sm ring-4 ring-canvas-bank/25 aria-pressed:bg-canvas-danger aria-pressed:ring-canvas-danger/25 ${cluster.members.length >= 5 ? "size-11 text-body-sm" : "size-9 text-caption"} ${dragging ? "" : "transition-[left,top] duration-300 motion-reduce:transition-none"}`}
              >
                {cluster.members.length}
                {cluster.members.some((listing) => liked.has(listing.id)) && (
                  <span className="absolute -top-1 -right-1 grid size-5 place-items-center rounded-full bg-canvas-raised text-canvas-danger shadow-sm">
                    <HeartIcon filled className="size-3.5" />
                  </span>
                )}
              </button>
            </li>
          ))}
        {/* Every listing keeps a marker. Inside a group it waits hidden at the group's spot, so
            zooming in slides it out to its own spot, and zooming out folds it back in. */}
        {listings.map((listing) => {
          const cluster = groupOf.get(listing.id)!;
          const alone = cluster.members.length === 1;
          const spot = alone ? cluster.screen : project(spotOf(listing, area), camera);
          const at = alone ? spot : cluster.screen;
          return (
            <li key={listing.id}>
              <button
                type="button"
                data-listings={listing.id}
                disabled={!alone}
                aria-hidden={!alone}
                aria-pressed={alone ? picked === cluster.key : undefined}
                aria-label={t.pinLabel(
                  t.price(listing.deposit, listing.rent),
                  liked.has(listing.id),
                )}
                onClick={() => onPick(picked === cluster.key ? null : cluster.key)}
                style={{ left: `${at.x}%`, top: `${at.y}%` }}
                className={`group absolute flex min-h-7 -translate-x-1/2 -translate-y-1/2 items-center gap-0.5 rounded-full bg-canvas-ink px-2 text-caption font-semibold whitespace-nowrap text-canvas-raised shadow-sm disabled:pointer-events-none disabled:scale-50 disabled:opacity-0 aria-pressed:bg-canvas-danger ${dragging ? "" : "transition-[left,top,opacity,scale] duration-300 motion-reduce:transition-none"}`}
              >
                {liked.has(listing.id) && (
                  <HeartIcon
                    filled
                    className="-ml-0.5 size-3.5 text-canvas-danger group-aria-pressed:text-canvas-raised"
                  />
                )}
                {t.rentShort(listing.rent)}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="absolute top-2 right-2 z-20 grid overflow-hidden rounded-control bg-canvas-raised text-body shadow-sm">
        <button
          type="button"
          aria-label={t.zoomIn}
          disabled={camera.zoom === ZOOMS.length - 1}
          onClick={() => zoomBy(1)}
          className="grid size-9 place-items-center hover:bg-canvas disabled:text-canvas-muted/40 disabled:hover:bg-transparent"
        >
          +
        </button>
        <button
          type="button"
          aria-label={t.zoomOut}
          disabled={camera.zoom === 0}
          onClick={() => zoomBy(-1)}
          className="grid size-9 place-items-center border-t border-canvas-muted/20 hover:bg-canvas disabled:text-canvas-muted/40 disabled:hover:bg-transparent"
        >
          −
        </button>
      </div>
      <button
        type="button"
        aria-label={t.savedOnly}
        aria-pressed={savedOnly}
        title={t.savedOnly}
        onClick={() => onSavedOnly(!savedOnly)}
        className="absolute top-22 right-2 z-20 grid size-9 place-items-center rounded-control bg-canvas-raised text-canvas-muted shadow-sm hover:bg-canvas aria-pressed:bg-canvas-danger aria-pressed:text-canvas-raised"
      >
        <HeartIcon filled={savedOnly} className="size-4.5" />
      </button>
      {(camera.zoom > 0 || camera.x !== 0 || camera.y !== 0) && (
        <button
          type="button"
          aria-label={t.recenter}
          onClick={() => setCamera(START_CAMERA)}
          className="absolute top-33 right-2 z-20 grid size-9 place-items-center rounded-control bg-canvas-raised shadow-sm hover:bg-canvas"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4.5">
            <circle cx="10" cy="10" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="10" cy="10" r="1.6" fill="currentColor" />
            <path d="M10 2v3M10 15v3M2 10h3M15 10h3" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
      )}
      {/* How many rooms are in view, as map apps say above the map; it follows every drag. */}
      <p
        aria-hidden={loading}
        className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2 rounded-full bg-canvas-raised px-3 py-1 text-caption font-medium whitespace-nowrap shadow-sm"
      >
        {loading
          ? t.loading
          : savedOnly
            ? listings.length === 0
              ? t.noneSaved
              : t.savedInView(inView)
            : listings.length === 0
              ? t.empty
              : t.inView(inView)}
      </p>
      {open && !loading && (
        <section
          data-map-sheet
          aria-label={t.mapSheet(open.members.length)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              closeSheet();
            }
          }}
          className="absolute inset-x-2 bottom-2 z-20 max-h-48 cursor-auto overflow-y-auto rounded-control bg-canvas-raised p-2 shadow-md"
        >
          <div className="flex items-center justify-between px-1">
            <p className="text-caption font-medium">{t.mapSheet(open.members.length)}</p>
            <button
              type="button"
              onClick={closeSheet}
              className="min-h-8 px-2 text-caption text-canvas-muted hover:text-canvas-ink"
            >
              {t.closeSheet}
            </button>
          </div>
          <ul className="grid gap-1">{open.members.map(renderRow)}</ul>
        </section>
      )}
    </div>
  );
}

/** The list with this item taken out if it was in, or put in if it was not. */
function toggled<T>(items: readonly T[], item: T): readonly T[] {
  return items.includes(item) ? items.filter((other) => other !== item) : [...items, item];
}

function BellIcon({ filled }: { readonly filled: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-3.5">
      <path
        d="M5 13.5V9a5 5 0 0 1 10 0v4.5l1.5 1.5h-13ZM8.2 16.8a2 2 0 0 0 3.6 0"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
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

function ListingRow({
  listing,
  station,
  liked,
  onOpen,
  onLike,
  showCost = false,
}: {
  readonly listing: Listing;
  readonly station: string;
  readonly liked: boolean;
  /** Whether to add up rent and maintenance, when the list is sorted by it. */
  readonly showCost?: boolean;
  readonly onOpen: () => void;
  readonly onLike: (button: HTMLButtonElement) => void;
}) {
  const t = useMessages().roomGuide;
  return (
    <li className="relative flex gap-3 rounded-control p-1 hover:bg-canvas">
      <FloorPlan kind={listing.kind} />
      <div className="min-w-0 flex-1">
        {/* The whole card opens the listing; the heart sits above it. */}
        <button
          id={`room-${listing.id}`}
          type="button"
          onClick={onOpen}
          className="text-left text-body-sm font-semibold after:absolute after:inset-0 after:rounded-control"
        >
          {t.price(listing.deposit, listing.rent)}
        </button>
        {showCost && (
          <p className="text-caption font-semibold text-canvas-bank">
            {t.monthlyCost(monthlyCost(listing))}
          </p>
        )}
        <p className="text-caption">
          {t.kinds[listing.kind]} · {t.maintenance(listing.maintenance)}
        </p>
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
      <button
        type="button"
        aria-pressed={liked}
        aria-label={`${t.price(listing.deposit, listing.rent)} ${t.like}`}
        data-like={listing.id}
        onClick={(event) => onLike(event.currentTarget)}
        className="relative z-10 grid size-10 shrink-0 place-items-center rounded-control text-canvas-muted hover:bg-canvas-raised aria-pressed:text-canvas-danger"
      >
        <HeartIcon filled={liked} />
      </button>
    </li>
  );
}

/** A listing opened from the list, laid out as room apps do: price, the room, features, ask. */
function RoomDetail({
  listing,
  station,
  liked,
  asked,
  onLike,
  onAsk,
  onBack,
}: {
  readonly listing: Listing;
  readonly station: string;
  readonly liked: boolean;
  readonly asked: boolean;
  readonly onLike: () => void;
  readonly onAsk: () => void;
  readonly onBack: () => void;
}) {
  const t = useMessages().roomGuide;
  const heading = useRef<HTMLHeadingElement>(null);
  const askButton = useRef<HTMLButtonElement>(null);
  const [asking, setAsking] = useState(false);
  useEffect(() => heading.current?.focus(), []);
  const rows: [string, string][] = [
    [t.size, t.sizeValue(listing.area)],
    [t.floorLabel, t.floorValue(listing.floor)],
    [t.station, t.stationValue(station, listing.walk)],
    [t.moveInLabel, t.moveIn[listing.moveIn]],
  ];
  return (
    <div className="relative flex w-full max-w-4xl flex-col self-stretch overflow-hidden rounded-surface bg-canvas-raised text-canvas-ink scheme-light">
      <header
        inert={asking}
        className="flex min-h-12 items-center gap-1 border-b border-canvas-muted/20 px-2"
      >
        <button
          type="button"
          aria-label={t.backToList}
          onClick={onBack}
          className="grid size-10 place-items-center rounded-control hover:bg-canvas"
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5">
            <path d="m12.5 4-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </button>
        <span className="text-body-sm text-canvas-muted">{t.kinds[listing.kind]}</span>
      </header>
      <div inert={asking} className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[1fr_1fr]">
        <RoomPhotos kind={listing.kind} />
        <div className="p-4 md:p-6">
          <h2 ref={heading} tabIndex={-1} className="text-title font-semibold outline-none">
            {t.price(listing.deposit, listing.rent)}
          </h2>
          <p className="mt-0.5 text-body-sm text-canvas-muted">
            {t.maintenance(listing.maintenance)} · {t.moveIn[listing.moveIn]}
          </p>
          <h3 className="mt-4 text-caption font-medium text-canvas-muted">{t.priceInfo}</h3>
          <dl className="mt-1 grid grid-cols-3 gap-2 text-center">
            {(
              [
                [t.deposit, listing.deposit],
                [t.monthly, listing.rent],
                [t.maintenanceFee, listing.maintenance],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className="rounded-control bg-canvas px-1 py-2">
                <dt className="text-caption text-canvas-muted">{label}</dt>
                <dd className="text-body-sm font-semibold">{t.manwon(value)}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mt-4 text-caption font-medium text-canvas-muted">{t.roomInfo}</h3>
          <dl className="mt-1 grid gap-1 text-body-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3">
                <dt className="text-canvas-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-3">
              <dt className="text-canvas-muted">{t.optionsLabel}</dt>
              <dd>
                {listing.features.length
                  ? listing.features.map((feature) => t.optionNames[feature]).join(", ")
                  : t.noOptions}
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <div inert={asking} className="border-t border-canvas-muted/20 p-3">
        <p role="status" className="mb-2 text-caption text-canvas-success empty:hidden">
          {asked ? t.inquiryDone : ""}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            aria-pressed={liked}
            aria-label={t.like}
            onClick={onLike}
            className="grid size-12 shrink-0 place-items-center rounded-control border border-canvas-muted/40 text-canvas-muted hover:bg-canvas aria-pressed:text-canvas-danger"
          >
            <HeartIcon filled={liked} />
          </button>
          <button
            ref={askButton}
            type="button"
            disabled={asked}
            onClick={() => setAsking(true)}
            className="min-h-12 flex-1 rounded-control bg-canvas-ink px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85 disabled:bg-canvas-muted/25 disabled:text-canvas-muted"
          >
            {asked ? t.inquirySent : t.inquiry}
          </button>
        </div>
      </div>
      {asking && (
        <InquirySheet
          onClose={() => {
            setAsking(false);
            requestAnimationFrame(() => askButton.current?.focus());
          }}
          onSend={() => {
            setAsking(false);
            onAsk();
            requestAnimationFrame(() => heading.current?.focus());
          }}
        />
      )}
    </div>
  );
}

type Photo = "plan" | "room" | "kitchen" | "bath";
const PHOTOS: readonly Photo[] = ["plan", "room", "kitchen", "bath"];

/** The listing's photos, one at a time with the floor plan first, as listing apps show them. */
function RoomPhotos({ kind }: { readonly kind: Kind }) {
  const t = useMessages().roomGuide;
  const [index, setIndex] = useState(0);
  const photo = PHOTOS[index]!;
  const arrow =
    "absolute top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-canvas-raised/90 text-canvas-ink shadow-sm hover:bg-canvas-raised disabled:opacity-0";
  return (
    <section
      aria-label={t.photos}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") setIndex(Math.min(PHOTOS.length - 1, index + 1));
        if (event.key === "ArrowLeft") setIndex(Math.max(0, index - 1));
      }}
      className="relative grid place-items-center bg-canvas p-4"
    >
      <figure className="grid place-items-center">
        {photo === "plan" ? <FloorPlan kind={kind} large /> : <RoomPhoto photo={photo} />}
        <figcaption
          aria-live="polite"
          className="absolute right-3 bottom-3 rounded-full bg-canvas-ink/70 px-2 py-0.5 text-caption text-canvas-raised tabular-nums"
        >
          {t.photoCount(t.photoNames[photo], index + 1, PHOTOS.length)}
        </figcaption>
      </figure>
      <button
        type="button"
        aria-label={t.prevPhoto}
        disabled={index === 0}
        onClick={() => setIndex(index - 1)}
        className={`${arrow} left-3`}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <path d="m12.5 4-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
      <button
        type="button"
        aria-label={t.nextPhoto}
        disabled={index === PHOTOS.length - 1}
        onClick={() => setIndex(index + 1)}
        className={`${arrow} right-3`}
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-4">
          <path d="m7.5 4 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      </button>
    </section>
  );
}

/** A drawn photo of the room, the kitchen or the bathroom, the size of the large floor plan. */
function RoomPhoto({ photo }: { readonly photo: Exclude<Photo, "plan"> }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 80"
      className="h-40 w-48 shrink-0 rounded-control bg-canvas-raised md:h-60 md:w-72"
    >
      <rect x="0" y="58" width="96" height="22" className="fill-canvas-muted/25" />
      {photo === "room" && (
        <>
          {/* Window with the view outside, a bed and a desk. */}
          <rect
            x="34"
            y="12"
            width="28"
            height="22"
            className="fill-canvas-bank/15 stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path d="M48 12v22M34 23h28" className="stroke-canvas-muted" strokeWidth="1" />
          <rect x="8" y="44" width="34" height="18" rx="2" className="fill-canvas-muted/40" />
          <rect
            x="8"
            y="40"
            width="10"
            height="8"
            rx="2"
            className="fill-canvas-raised stroke-canvas-muted"
            strokeWidth="1"
          />
          <rect x="62" y="42" width="26" height="3" className="fill-canvas-ink/70" />
          <path d="M65 45v15M85 45v15" className="stroke-canvas-ink/70" strokeWidth="1.5" />
          <rect x="70" y="34" width="10" height="8" rx="1" className="fill-canvas-muted/50" />
        </>
      )}
      {photo === "kitchen" && (
        <>
          {/* Wall cupboards, a counter with a sink and two burners, and a small fridge. */}
          <rect
            x="8"
            y="10"
            width="56"
            height="14"
            className="fill-canvas-muted/30 stroke-canvas-muted"
            strokeWidth="1"
          />
          <path d="M22 10v14M36 10v14M50 10v14" className="stroke-canvas-muted" strokeWidth="1" />
          <rect
            x="8"
            y="40"
            width="56"
            height="20"
            className="fill-canvas-muted/30 stroke-canvas-muted"
            strokeWidth="1"
          />
          <rect x="8" y="38" width="56" height="3" className="fill-canvas-ink/60" />
          <rect
            x="14"
            y="34"
            width="16"
            height="4"
            rx="1"
            className="fill-canvas-raised stroke-canvas-muted"
            strokeWidth="1"
          />
          <path d="M22 34v-6h4" fill="none" className="stroke-canvas-muted" strokeWidth="1.5" />
          <circle
            cx="44"
            cy="36"
            r="3"
            fill="none"
            className="stroke-canvas-ink/70"
            strokeWidth="1.5"
          />
          <circle
            cx="55"
            cy="36"
            r="3"
            fill="none"
            className="stroke-canvas-ink/70"
            strokeWidth="1.5"
          />
          <rect
            x="70"
            y="24"
            width="18"
            height="36"
            rx="2"
            className="fill-canvas-raised stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path d="M70 38h18M84 28v6M84 42v8" className="stroke-canvas-muted" strokeWidth="1.5" />
        </>
      )}
      {photo === "bath" && (
        <>
          {/* Tiled wall, a mirror over the basin, a toilet and the shower head. */}
          <path
            d="M0 18h96M0 30h96M0 42h96M16 0v58M32 0v58M48 0v58M64 0v58M80 0v58"
            className="stroke-canvas-muted/30"
            strokeWidth="1"
          />
          <rect
            x="14"
            y="12"
            width="20"
            height="16"
            rx="2"
            className="fill-canvas-bank/15 stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path
            d="M12 38h24l-3 8H15Z"
            className="fill-canvas-raised stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path d="M24 46v14" className="stroke-canvas-muted" strokeWidth="2" />
          <rect
            x="46"
            y="36"
            width="12"
            height="10"
            rx="1"
            className="fill-canvas-raised stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path
            d="M44 48h16a2 2 0 0 1-2 6h-4v6h-4v-6h-4a2 2 0 0 1-2-6Z"
            className="fill-canvas-raised stroke-canvas-muted"
            strokeWidth="1.5"
          />
          <path d="M80 8v8h-6" fill="none" className="stroke-canvas-ink/70" strokeWidth="1.5" />
          <circle cx="72" cy="17" r="3" className="fill-canvas-ink/60" />
          <path
            d="M70 24l-2 8M72 24v8M74 24l2 8"
            className="stroke-canvas-bank/50"
            strokeWidth="1"
          />
        </>
      )}
    </svg>
  );
}

/** Puts dashes in a Korean mobile number as it is typed: 010-1234-5678. */
function phoneText(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, digits.length - 4)}-${digits.slice(-4)}`;
}

/** What to ask the agent, when to visit and how to be reached; the phone and a question are needed. */
function InquirySheet({
  onClose,
  onSend,
}: {
  readonly onClose: () => void;
  readonly onSend: () => void;
}) {
  const t = useMessages().roomGuide;
  const [picked, setPicked] = useState<ReadonlySet<number>>(new Set());
  const [message, setMessage] = useState("");
  const [visit, setVisit] = useState(-1);
  const [phone, setPhone] = useState("");
  const [safe, setSafe] = useState(true);
  const [tried, setTried] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => title.current?.focus(), []);
  const noQuestion = picked.size === 0 && !message.trim();
  const badPhone = !/^01\d{8,9}$/.test(phone.replace(/\D/g, ""));
  const field =
    "mt-1 w-full rounded-control border border-canvas-muted/50 bg-canvas-raised px-3 text-body-sm focus:border-canvas-ink focus:outline-none aria-invalid:border-canvas-danger";
  return (
    <div
      className="absolute inset-0 z-30 flex items-end bg-canvas-ink/40 md:items-center md:justify-center"
      onKeyDown={(event) => {
        if (event.key === "Escape") onClose();
      }}
    >
      <form
        ref={form}
        onKeyDown={keepTabInside}
        role="dialog"
        aria-modal="true"
        aria-labelledby="inquiry-title"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          setTried(true);
          if (noQuestion) {
            form.current?.querySelector<HTMLInputElement>("[data-question]")?.focus();
            return;
          }
          if (badPhone) {
            form.current?.querySelector<HTMLInputElement>("input[type=tel]")?.focus();
            return;
          }
          onSend();
        }}
        className="max-h-full w-full overflow-y-auto rounded-t-surface bg-canvas-raised p-4 md:max-w-md md:rounded-surface md:p-5"
      >
        <div className="flex items-center justify-between">
          <h3
            ref={title}
            id="inquiry-title"
            tabIndex={-1}
            className="text-body font-semibold outline-none"
          >
            {t.inquiryTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-9 rounded-control px-2 text-body-sm text-canvas-muted hover:bg-canvas"
          >
            {t.closeInquiry}
          </button>
        </div>
        <fieldset className="mt-3">
          <legend className="text-caption font-medium text-canvas-muted">{t.questionsLabel}</legend>
          <div className="mt-1 grid gap-1">
            {t.questions.map((question, index) => (
              <label key={question} className="flex min-h-9 items-center gap-2 text-body-sm">
                <input
                  type="checkbox"
                  data-question={index === 0 ? "" : undefined}
                  checked={picked.has(index)}
                  aria-invalid={tried && noQuestion}
                  aria-describedby="inquiry-question-error"
                  onChange={() => {
                    const next = new Set(picked);
                    if (next.has(index)) next.delete(index);
                    else next.add(index);
                    setPicked(next);
                  }}
                  className="size-4 accent-canvas-ink"
                />
                {question}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-2 block text-caption font-medium text-canvas-muted">
          {t.messageLabel}
          <textarea
            value={message}
            rows={2}
            maxLength={200}
            placeholder={t.messagePlaceholder}
            aria-describedby="inquiry-question-error"
            onChange={(event) => setMessage(event.target.value)}
            className={`${field} resize-none py-2 placeholder:text-canvas-muted`}
          />
        </label>
        <p
          id="inquiry-question-error"
          className="text-caption font-medium text-canvas-danger empty:hidden"
        >
          {tried && noQuestion ? t.needQuestion : ""}
        </p>
        <label className="mt-2 block text-caption font-medium text-canvas-muted">
          {t.visitLabel}
          <select
            value={visit}
            onChange={(event) => setVisit(Number(event.target.value))}
            className={`${field} h-10`}
          >
            <option value={-1}>{t.visitNone}</option>
            {t.visitDays.map((day, index) => (
              <option key={day} value={index}>
                {day}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-2 block text-caption font-medium text-canvas-muted">
          {t.phoneLabel}
          <input
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            value={phone}
            placeholder={t.phonePlaceholder}
            aria-invalid={tried && badPhone}
            aria-describedby="inquiry-phone-error"
            onChange={(event) => setPhone(phoneText(event.target.value))}
            className={`${field} h-10 placeholder:text-canvas-muted`}
          />
        </label>
        <p
          id="inquiry-phone-error"
          className="text-caption font-medium text-canvas-danger empty:hidden"
        >
          {tried && badPhone ? t.needPhone : ""}
        </p>
        <label className="mt-2 flex min-h-9 items-center gap-2 text-body-sm">
          <input
            type="checkbox"
            checked={safe}
            onChange={(event) => setSafe(event.target.checked)}
            className="size-4 accent-canvas-ink"
          />
          {t.safeNumber}
        </label>
        <button
          type="submit"
          className="mt-3 min-h-11 w-full rounded-control bg-canvas-ink px-4 text-body-sm font-semibold text-canvas-raised hover:bg-canvas-ink/85"
        >
          {t.sendInquiry}
        </button>
      </form>
    </div>
  );
}

function HeartIcon({
  filled,
  className = "size-5",
}: {
  readonly filled: boolean;
  readonly className?: string;
}) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className={className}>
      <path
        d="M10 16.5s-6.5-3.8-6.5-8.3A3.6 3.6 0 0 1 10 6a3.6 3.6 0 0 1 6.5 2.2c0 4.5-6.5 8.3-6.5 8.3Z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A small floor plan for each kind of studio. */
function FloorPlan({ kind, large = false }: { readonly kind: Kind; readonly large?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 96 80"
      className={`shrink-0 rounded-control bg-canvas ${large ? "h-40 w-48 md:h-60 md:w-72" : "h-20 w-24"}`}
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
