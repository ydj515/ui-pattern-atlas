export type Area = "many" | "few";
export type Feature = "pet" | "parking" | "elevator" | "furnished";
export type Kind = "open" | "split" | "loft";

export const FEATURES: readonly Feature[] = ["pet", "parking", "elevator", "furnished"];
export const KINDS: readonly Kind[] = ["open", "split", "loft"];
/** The caps offered for the deposit and the rent, in 만원, and the smallest sizes, in ㎡. */
export const DEPOSIT_CAPS = [300, 500, 1_000] as const;
export const RENTS = [40, 50, 60] as const;
export const SIZES = [20, 25] as const;
export const WALKS = [5, 10] as const;

export interface Listing {
  readonly id: number;
  readonly kind: Kind;
  /** Deposit and monthly rent, in units of 10,000 won. */
  readonly deposit: number;
  readonly rent: number;
  readonly area: number;
  readonly floor: number;
  /** Index into the neighborhood's station names. */
  readonly station: number;
  readonly walk: number;
  readonly features: readonly Feature[];
  /** The monthly maintenance fee, in units of 10,000 won. */
  readonly maintenance: number;
  readonly moveIn: "now" | "later";
}

/**
 * What renters narrow the list by, as room apps offer it. A cap or a minimum of `null` means
 * any; an empty list of kinds or features means every one.
 */
export interface Filters {
  readonly kinds: readonly Kind[];
  readonly deposit: number | null;
  readonly rent: number | null;
  /** Whether the rent cap counts the maintenance fee too, which is what the month costs. */
  readonly withFee: boolean;
  readonly size: number | null;
  readonly walk: number | null;
  readonly moveInNow: boolean;
  readonly features: readonly Feature[];
}

export const NO_FILTERS: Filters = {
  kinds: [],
  deposit: null,
  rent: null,
  withFee: false,
  size: null,
  walk: null,
  moveInNow: false,
  features: [],
};

/** How many conditions are set, for the count beside the filter title. */
export const filterCount = (filters: Filters) =>
  filters.kinds.length +
  filters.features.length +
  [filters.deposit, filters.rent, filters.size, filters.walk].filter((value) => value !== null)
    .length +
  Number(filters.withFee && filters.rent !== null) +
  Number(filters.moveInNow);

/** One string per set of conditions, the same whatever order the choices were made in. */
export const filtersKey = (filters: Filters) =>
  JSON.stringify({
    ...filters,
    // Without a rent cap there is no fee to count in, so the choice does not change the search.
    withFee: filters.withFee && filters.rent !== null,
    kinds: filters.kinds.toSorted(),
    features: filters.features.toSorted(),
  });

export const sameFilters = (a: Filters, b: Filters) => filtersKey(a) === filtersKey(b);

export type Sort = "recommended" | "cost" | "walk" | "area";
export const SORTS: readonly Sort[] = ["recommended", "cost", "walk", "area"];

/** What the room costs each month: the rent and the maintenance fee, in 만원. */
export const monthlyCost = (listing: Listing) => listing.rent + listing.maintenance;

/**
 * The listings in the order picked: as they came, lowest monthly cost first (rent and
 * maintenance, then deposit), closest to the station first, or largest first. Walks and sizes
 * that tie go by the monthly cost; other ties keep their order.
 */
export function sortListings(listings: readonly Listing[], sort: Sort): readonly Listing[] {
  if (sort === "recommended") return listings;
  const byCost = (a: Listing, b: Listing) =>
    monthlyCost(a) - monthlyCost(b) || a.deposit - b.deposit;
  const compare = {
    cost: byCost,
    walk: (a: Listing, b: Listing) => a.walk - b.walk || byCost(a, b),
    area: (a: Listing, b: Listing) => b.area - a.area || byCost(a, b),
  }[sort];
  return listings.toSorted(compare);
}

const DEPOSITS = [500, 1_000, 2_000, 300];

/**
 * Made-up listings, the same on every visit: plenty in one neighborhood, few in the other. Ids
 * start at `firstId` so no two neighborhoods share one, as a saved room must stay that room.
 */
function makeListings(
  count: number,
  offset: number,
  stations: number,
  firstId: number,
): readonly Listing[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = index + offset;
    const floor = 1 + ((seed * 3) % 6);
    const features: Feature[] = [];
    if (seed % 5 === 0 || seed % 7 === 2) features.push("pet");
    if (seed % 3 === 0) features.push("parking");
    if (floor >= 4) features.push("elevator");
    if (seed % 2 === 0) features.push("furnished");
    return {
      id: firstId + index,
      kind: KINDS[seed % 3]!,
      deposit: DEPOSITS[seed % 4]!,
      rent: 38 + ((seed * 7) % 35),
      area: 17 + ((seed * 4) % 15),
      floor,
      station: seed % stations,
      walk: 3 + ((seed * 5) % 14),
      features,
      maintenance: 3 + ((seed * 3) % 8),
      moveIn: (seed * 5) % 7 < 2 ? "later" : "now",
    };
  });
}

export const LISTINGS: Record<Area, readonly Listing[]> = {
  many: makeListings(42, 0, 2, 1),
  few: makeListings(9, 5, 1, 101),
};

export function matches(listing: Listing, filters: Filters) {
  const rent = filters.withFee ? monthlyCost(listing) : listing.rent;
  return (
    (filters.kinds.length === 0 || filters.kinds.includes(listing.kind)) &&
    (filters.deposit === null || listing.deposit <= filters.deposit) &&
    (filters.rent === null || rent <= filters.rent) &&
    (filters.size === null || listing.area >= filters.size) &&
    (filters.walk === null || listing.walk <= filters.walk) &&
    (!filters.moveInNow || listing.moveIn === "now") &&
    filters.features.every((feature) => listing.features.includes(feature))
  );
}

export const filterListings = (area: Area, filters: Filters) =>
  LISTINGS[area].filter((listing) => matches(listing, filters));
