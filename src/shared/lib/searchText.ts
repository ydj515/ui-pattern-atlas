/**
 * Text rules the site search and the MCP server share, so that a name, alias or short Latin word
 * that one of them finds, the other finds too. What each does with a match (the site's AND of
 * every word, MCP's ranking of a whole sentence) stays in its own module.
 */

/**
 * Lowercases and strips whitespace, hyphens, underscores, middle dots and apostrophes so that
 * "바텀 시트", "바텀시트", "Bottom-Sheet", "확대·축소" and "What's New" compare equal.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s\-_·'’]+/g, "");
}

/**
 * What separates the words of a sentence: spaces, quotes and punctuation, including the
 * Korean and Japanese ones. A hyphen stays inside a word, so "sign-up" is one word.
 */
export const WORD_SEPARATORS = /[\s,.;:!?/()[\]{}"'·・、。]+/;

/** Folded text for matching, and the lowercased original for word boundaries. */
export interface SearchField {
  readonly normalized: string;
  readonly raw: string;
}

export function toSearchField(value: string): SearchField {
  return {
    normalized: normalizeSearchText(value),
    raw: value.normalize("NFC").toLowerCase(),
  };
}

const SHORT_ASCII_TERM = /^[a-z0-9]{1,3}$/;

/**
 * Short Latin words such as "AI", "OTT", "UI" or "CTA" (normalized, one to three letters or
 * digits). Found anywhere, they would match inside "Tailwind", "bottom" or "bell menu", so they
 * are matched at word boundaries instead.
 */
export function isShortAsciiTerm(term: string): boolean {
  return SHORT_ASCII_TERM.test(term);
}

function isAsciiAlphaNum(code: number): boolean {
  return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
}

/**
 * Whether `word` occurs in the lowercased `raw` text with no Latin letter or digit just before
 * it and, when `wholeWord`, none just after it either. Hangul and punctuation count as
 * boundaries, so "otp를" contains the word "otp".
 */
export function containsAsciiWord(raw: string, word: string, wholeWord = true): boolean {
  let index = raw.indexOf(word);
  while (index !== -1) {
    const end = index + word.length;
    const startOk = index === 0 || !isAsciiAlphaNum(raw.charCodeAt(index - 1));
    const endOk = !wholeWord || end === raw.length || !isAsciiAlphaNum(raw.charCodeAt(end));
    if (startOk && endOk) return true;
    index = raw.indexOf(word, index + 1);
  }
  return false;
}
