import { describe, expect, it } from "vitest";

import { filterListings, NO_FILTERS } from "@/pages/room-search-guide/model/listings";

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
