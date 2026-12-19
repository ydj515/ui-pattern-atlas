import { describe, expect, it } from "vitest";

import {
  containsAsciiWord,
  isShortAsciiTerm,
  normalizeSearchText,
  toSearchField,
} from "@/shared/lib/searchText";

describe("normalizeSearchText", () => {
  it.each([
    ["바텀 시트", "바텀시트"],
    ["Bottom-Sheet", "bottomsheet"],
    ["확대·축소", "확대축소"],
    ["What's New", "whatsnew"],
    ["What’s_new", "whatsnew"],
    // A decomposed Hangul syllable (NFD) folds to the composed one.
    ["\u1100\u1161", "가"],
  ])("folds %j to %j", (value, folded) => {
    expect(normalizeSearchText(value)).toBe(folded);
  });

  it("keeps the raw text lowercased with its spaces for word boundaries", () => {
    expect(toSearchField("OTT Profile Picker")).toEqual({
      normalized: "ottprofilepicker",
      raw: "ott profile picker",
    });
  });
});

describe("short Latin words", () => {
  it.each(["ai", "ott", "ui", "cta", "2fa", "a"])("treats %j as a short word", (term) => {
    expect(isShortAsciiTerm(term)).toBe(true);
  });

  it.each(["menu", "otp입력", "결제", ""])("does not treat %j as one", (term) => {
    expect(isShortAsciiTerm(term)).toBe(false);
  });

  it.each([
    ["ott profile", "ott", true],
    ["bottom sheet", "ott", false],
    ["tailwind", "ai", false],
    ["ai chat", "ai", true],
    // Hangul and punctuation are boundaries, so a particle does not hide the word.
    ["otp를 입력", "otp", true],
    ["(cta)", "cta", true],
  ])("finds %j containing the whole word %j: %s", (raw, word, found) => {
    expect(containsAsciiWord(raw, word)).toBe(found);
  });

  it("can ask for the word start only", () => {
    expect(containsAsciiWord("tabs", "tab", false)).toBe(true);
    expect(containsAsciiWord("tabs", "tab")).toBe(false);
    expect(containsAsciiWord("stab", "tab", false)).toBe(false);
  });
});
