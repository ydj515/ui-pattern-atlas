import { describe, expect, it } from "vitest";

import { filterListings, NO_FILTERS, sortListings } from "@/pages/room-search-guide/model/listings";

const steps = [
  NO_FILTERS,
  { ...NO_FILTERS, rent: 50 },
  { ...NO_FILTERS, rent: 50, walk: 10 },
  { rent: 50, walk: 10, features: ["pet"] as const },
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

  it("keeps the recommended order", () => {
    expect(sortListings(listings, "recommended")).toBe(listings);
  });

  it("puts the lowest rent first", () => {
    const rents = sortListings(listings, "rent").map((listing) => listing.rent);
    expect(rents).toEqual(rents.toSorted((a, b) => a - b));
    expect(sortListings(listings, "rent")).toHaveLength(listings.length);
  });

  it("puts the closest to the station first, then the lowest rent", () => {
    const sorted = sortListings(listings, "walk");
    for (const [index, listing] of sorted.entries()) {
      const next = sorted[index + 1];
      if (!next) break;
      expect(
        listing.walk < next.walk || (listing.walk === next.walk && listing.rent <= next.rent),
      ).toBe(true);
    }
  });
});
