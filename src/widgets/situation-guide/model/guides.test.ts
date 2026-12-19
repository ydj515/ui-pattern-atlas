import { describe, expect, it } from "vitest";

import { MESSAGES } from "@/shared/i18n/messages";
import { GUIDES, searchGuides } from "@/widgets/situation-guide/model/guides";

const paths = (text: string, locale: "ko" | "en") =>
  searchGuides(text, MESSAGES[locale]).map((guide) => guide.path);

describe("searchGuides", () => {
  it.each(["ko", "en"] as const)(
    "finds every guide by its name and its question (%s)",
    (locale) => {
      for (const guide of GUIDES) {
        const copy = MESSAGES[locale][guide.messages];
        expect(paths(copy.entry, locale), copy.entry).toContain(guide.path);
        expect(paths(copy.title, locale), copy.title).toContain(guide.path);
      }
    },
  );

  it("ignores spacing and case, and needs every word somewhere in the flow", () => {
    expect(paths("호텔객실예약하기", "ko")).toEqual(["/guides/hotel-booking"]);
    expect(paths("BOOKING a hotel ROOM", "en")).toEqual(["/guides/hotel-booking"]);
    // "호텔" is in the name and "요금 확인" is a step of the same flow.
    expect(paths("호텔 요금", "ko")).toEqual(["/guides/hotel-booking"]);
    expect(paths("호텔 송금", "ko")).toEqual([]);
  });

  it("keeps every guide for an empty search", () => {
    expect(paths("  ", "ko")).toHaveLength(GUIDES.length);
  });
});
