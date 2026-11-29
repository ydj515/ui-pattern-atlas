import { createContext, useContext, type ReactNode } from "react";

/**
 * Site languages. Korean lives at the existing addresses; English mirrors every page under
 * `/en/`, so a link keeps its language and switching only adds or drops that prefix.
 */
export const LOCALES = ["ko", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_STORAGE_KEY = "ui-pattern-atlas:locale";

/** How each language names itself in the language menu. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = { ko: "한국어", en: "English" };

/** Short language codes for the compact language button on small screens. */
export const LOCALE_CODES: Readonly<Record<Locale, string>> = { ko: "KO", en: "EN" };

function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

/** Reads an explicit language choice saved by the language switcher, or `null` if unset. */
export function readLocalePreference(): Locale | null {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : null;
  } catch {
    // Storage can be blocked; treat as no explicit preference.
    return null;
  }
}

/** Saves an explicit language choice so root visits honor the user's switch. */
export function storeLocalePreference(locale: Locale): void {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Not persisting is acceptable; the link still opens the selected language.
  }
}

/**
 * Picks the site language from `navigator.languages` in priority order.
 * Non-Korean visitors default to English; an empty list stays on Korean.
 */
export function preferredBrowserLocale(languages: readonly string[]): Locale {
  if (languages.length === 0) return "ko";
  for (const language of languages) {
    const primary = language.trim().toLowerCase().split("-")[0];
    if (primary === "ko") return "ko";
    if (primary === "en") return "en";
  }
  return "en";
}

/**
 * Redirect target when a visitor lands on the root address (`/`) without an explicit saved
 * preference and their browser prefers a non-Korean language. Deep links keep their URL language.
 */
export function autoLocaleRedirectHref(
  location: { readonly pathname: string; readonly search: string; readonly hash: string },
  storedPreference: Locale | null,
  browserLanguages: readonly string[],
): string | null {
  if (location.pathname !== "/" || storedPreference !== null) return null;
  if (preferredBrowserLocale(browserLanguages) !== "en") return null;
  return localizedHref("en", `/${location.search}${location.hash}`);
}

/** Language of a browser path. The site is served from the root. */
export function localeFromPathname(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ko";
}

/** Router basename for a language: `/en` for English, the root for Korean. */
export function routerBasename(locale: Locale): string {
  return locale === "en" ? "/en" : "/";
}

/**
 * Full address of a router path (`/patterns/toast?q=a#x`) in a language. Switching languages
 * loads this address, so each language keeps its own router basename.
 */
export function localizedHref(locale: Locale, path: string): string {
  const rest = path.replace(/^\//, "");
  return locale === "en" ? `/en/${rest}` : `/${rest}`;
}

const LocaleContext = createContext<Locale>("ko");

export function LocaleProvider({
  locale,
  children,
}: {
  readonly locale: Locale;
  readonly children: ReactNode;
}) {
  return <LocaleContext value={locale}>{children}</LocaleContext>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}
