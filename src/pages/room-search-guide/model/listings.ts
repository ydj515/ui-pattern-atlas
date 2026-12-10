export type Area = "many" | "few";
export type Feature = "pet" | "parking" | "elevator" | "furnished";
export type Kind = "open" | "split" | "loft";

export const FEATURES: readonly Feature[] = ["pet", "parking", "elevator", "furnished"];
export const RENTS = [40, 50, 60] as const;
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

export interface Filters {
  readonly rent: number | null;
  readonly walk: number | null;
  readonly features: readonly Feature[];
}

export const NO_FILTERS: Filters = { rent: null, walk: null, features: [] };

export type Sort = "recommended" | "rent" | "walk";
export const SORTS: readonly Sort[] = ["recommended", "rent", "walk"];

/**
 * The listings in the order picked: as they came, lowest rent first (then maintenance, then
 * deposit), or closest to the station first (then lowest rent). Ties keep their order.
 */
export function sortListings(listings: readonly Listing[], sort: Sort): readonly Listing[] {
  if (sort === "recommended") return listings;
  const byRent = (a: Listing, b: Listing) =>
    a.rent - b.rent || a.maintenance - b.maintenance || a.deposit - b.deposit;
  return listings.toSorted(sort === "rent" ? byRent : (a, b) => a.walk - b.walk || byRent(a, b));
}

const KINDS: readonly Kind[] = ["open", "split", "loft"];
const DEPOSITS = [500, 1_000, 2_000, 300];

/** Made-up listings, the same on every visit: plenty in one neighborhood, few in the other. */
function makeListings(count: number, offset: number, stations: number): readonly Listing[] {
  return Array.from({ length: count }, (_, index) => {
    const seed = index + offset;
    const floor = 1 + ((seed * 3) % 6);
    const features: Feature[] = [];
    if (seed % 5 === 0 || seed % 7 === 2) features.push("pet");
    if (seed % 3 === 0) features.push("parking");
    if (floor >= 4) features.push("elevator");
    if (seed % 2 === 0) features.push("furnished");
    return {
      id: seed,
      kind: KINDS[seed % 3]!,
      deposit: DEPOSITS[seed % 4]!,
      rent: 38 + ((seed * 7) % 35),
      area: 17 + ((seed * 4) % 15),
      floor,
      station: seed % stations,
      walk: 3 + ((seed * 5) % 14),
      features,
      maintenance: 3 + ((seed * 3) % 8),
      moveIn: seed % 3 === 0 ? "later" : "now",
    };
  });
}

export const LISTINGS: Record<Area, readonly Listing[]> = {
  many: makeListings(42, 0, 2),
  few: makeListings(9, 5, 1),
};

export function matches(listing: Listing, filters: Filters) {
  return (
    (filters.rent === null || listing.rent <= filters.rent) &&
    (filters.walk === null || listing.walk <= filters.walk) &&
    filters.features.every((feature) => listing.features.includes(feature))
  );
}

export const filterListings = (area: Area, filters: Filters) =>
  LISTINGS[area].filter((listing) => matches(listing, filters));
