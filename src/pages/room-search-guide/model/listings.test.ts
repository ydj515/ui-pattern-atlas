import { describe, expect, it } from "vitest";

import {
  filterListings,
  type Listing,
  monthlyCost,
  NO_FILTERS,
  sameFilters,
  sortListings,
} from "@/pages/room-search-guide/model/listings";

const steps = [
  NO_FILTERS,
  { ...NO_FILTERS, rent: 50 },
  { ...NO_FILTERS, rent: 50, walk: 10 },
  { ...NO_FILTERS, rent: 50, walk: 10, features: ["pet"] as const },
];

describe("room listings", () => {
  it("narrows the busy neighborhood without running out", () => {
    expect(steps.map((filters) => filterListings("many", filters).length)).toEqual([42, 18, 10, 5]);
  });

  it("runs out in the quiet neighborhood on the last filter the guide asks for", () => {
    expect(steps.map((filters) => filterListings("few", filters).length)).toEqual([9, 4, 1, 0]);
  });
});

describe("sortListings", () => {
  const listings = filterListings("many", NO_FILTERS);
  /** Whether every pair next to each other is in order by these keys, compared in turn. */
  const inOrder = (sorted: readonly Listing[], ...keys: ((listing: Listing) => number)[]) =>
    sorted.slice(1).every((next, index) => {
      const listing = sorted[index]!;
      for (const key of keys) {
        if (key(listing) !== key(next)) return key(listing) < key(next);
      }
      return true;
    });

  it("keeps the recommended order", () => {
    expect(sortListings(listings, "recommended")).toBe(listings);
  });

  it("puts the lowest rent and maintenance together first, then the lowest deposit", () => {
    const sorted = sortListings(listings, "cost");
    expect(sorted).toHaveLength(listings.length);
    expect(inOrder(sorted, monthlyCost, (listing) => listing.deposit)).toBe(true);
    expect(inOrder(listings, monthlyCost)).toBe(false);
  });

  it("puts the closest to the station first, then the lowest monthly cost", () => {
    expect(inOrder(sortListings(listings, "walk"), (listing) => listing.walk, monthlyCost)).toBe(
      true,
    );
  });

  it("puts the largest first, then the lowest monthly cost", () => {
    expect(inOrder(sortListings(listings, "area"), (listing) => -listing.area, monthlyCost)).toBe(
      true,
    );
  });
});

describe("sameFilters", () => {
  it("ignores counting the fee in while there is no rent cap", () => {
    expect(sameFilters({ ...NO_FILTERS, withFee: true }, NO_FILTERS)).toBe(true);
    expect(
      sameFilters({ ...NO_FILTERS, rent: 50, withFee: true }, { ...NO_FILTERS, rent: 50 }),
    ).toBe(false);
  });
});
