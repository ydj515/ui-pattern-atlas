import { afterEach, describe, expect, it, vi } from "vitest";

import {
  LOCALE_STORAGE_KEY,
  autoLocaleRedirectHref,
  localeFromPathname,
  localizedHref,
  preferredBrowserLocale,
  readLocalePreference,
  routerBasename,
  storeLocalePreference,
} from "@/shared/i18n/locale";
import { MESSAGES, type Messages } from "@/shared/i18n/messages";

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe("locale paths", () => {
  it.each([
    ["/", "ko"],
    ["/patterns/toast", "ko"],
    ["/en", "en"],
    ["/en/", "en"],
    ["/en/patterns/toast", "en"],
    ["/english-tips", "ko"],
  ] as const)("reads %s as %s", (pathname, locale) => {
    expect(localeFromPathname(pathname)).toBe(locale);
  });

  it("gives English its own router basename", () => {
    expect(routerBasename("ko")).toBe("/");
    expect(routerBasename("en")).toBe("/en");
  });

  it("builds the same page's address in each language", () => {
    const path = "/patterns/toast?q=a#accessibility";
    expect(localizedHref("en", path)).toBe("/en/patterns/toast?q=a#accessibility");
    expect(localizedHref("ko", path)).toBe("/patterns/toast?q=a#accessibility");
    expect(localizedHref("en", "/")).toBe("/en/");
    expect(localizedHref("ko", "/roadmap")).toBe("/roadmap");
  });
});

describe("browser locale redirect and preference", () => {
  it.each([
    [["ko-KR", "en-US"], "ko"],
    [["ko"], "ko"],
    [["en-US", "ko-KR"], "en"],
    [["en-GB"], "en"],
    [["ja-JP"], "en"],
    [["fr-FR", "ko-KR"], "ko"],
    [[], "ko"],
  ] as const)("resolves browser languages %j as %s", (languages, expected) => {
    expect(preferredBrowserLocale(languages)).toBe(expected);
  });

  it("redirects root visits to /en/ when browser prefers English and no preference is stored", () => {
    expect(
      autoLocaleRedirectHref({ pathname: "/", search: "?q=modal", hash: "#top" }, null, ["en-US"]),
    ).toBe("/en/?q=modal#top");
    expect(autoLocaleRedirectHref({ pathname: "/", search: "", hash: "" }, null, ["ja-JP"])).toBe(
      "/en/",
    );
  });

  it("skips redirect for Korean browsers, explicit stored preferences, and deep links", () => {
    expect(
      autoLocaleRedirectHref({ pathname: "/", search: "", hash: "" }, null, ["ko-KR"]),
    ).toBeNull();
    expect(
      autoLocaleRedirectHref({ pathname: "/", search: "", hash: "" }, "ko", ["en-US"]),
    ).toBeNull();
    expect(
      autoLocaleRedirectHref({ pathname: "/patterns/toast", search: "", hash: "" }, null, [
        "en-US",
      ]),
    ).toBeNull();
    expect(
      autoLocaleRedirectHref({ pathname: "/en/", search: "", hash: "" }, null, ["en-US"]),
    ).toBeNull();
  });

  it("reads and stores explicit locale preferences safely", () => {
    expect(readLocalePreference()).toBeNull();
    storeLocalePreference("ko");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("ko");
    expect(readLocalePreference()).toBe("ko");

    window.localStorage.setItem(LOCALE_STORAGE_KEY, "invalid");
    expect(readLocalePreference()).toBeNull();

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readLocalePreference()).toBeNull();
    expect(() => storeLocalePreference("en")).not.toThrow();
  });
});

/** Every string the messages can produce, with sample arguments for the functions. */
function texts(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "function")
    return [String((value as (...args: unknown[]) => unknown)(2, 3))];
  if (Array.isArray(value)) return value.flatMap(texts);
  if (value && typeof value === "object") return Object.values(value).flatMap(texts);
  return [];
}

describe("site messages", () => {
  it("has no Korean left in the English copy", () => {
    const korean = texts(MESSAGES.en).filter((text) => /[가-힣]/.test(text));
    expect(korean).toEqual([]);
  });

  it("leaves no English message empty", () => {
    expect(texts(MESSAGES.en).filter((text) => text.trim() === "")).toEqual([]);
  });

  it("notes the Korean demo copy only on English pages", () => {
    const notes = (messages: Messages) => [
      messages.catalog.demoLanguageNote,
      messages.detail.demoLanguageNote,
    ];
    expect(notes(MESSAGES.ko)).toEqual([null, null]);
    expect(notes(MESSAGES.en).every((note) => typeof note === "string")).toBe(true);
  });
});
