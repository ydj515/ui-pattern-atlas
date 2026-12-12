import { describe, expect, it } from "vitest";

import { ORDERS, TARGET, moveItem } from "@/pages/playlist-order-guide/model/playlist";

describe("playlist", () => {
  it("puts the song to move fifth in the short list and seventeenth in the long one", () => {
    expect(ORDERS.short.indexOf(TARGET)).toBe(4);
    expect(ORDERS.long.indexOf(TARGET)).toBe(16);
    expect(new Set(ORDERS.long).size).toBe(20);
  });

  it("moves an item and keeps it inside the list", () => {
    expect(moveItem(["a", "b", "c"], 2, 0)).toEqual(["c", "a", "b"]);
    expect(moveItem(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
    expect(moveItem(["a", "b", "c"], 0, -3)).toEqual(["a", "b", "c"]);
    expect(moveItem(["a", "b", "c"], 1, 9)).toEqual(["a", "c", "b"]);
  });
});
