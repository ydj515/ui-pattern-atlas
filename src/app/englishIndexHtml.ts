/**
 * Builds the English page shell from the built Korean `index.html`; `staticPages.ts` then gives
 * each English page its own title and description.
 *
 * Link previews read the static <head> without running scripts, so English addresses need
 * their own English title, description and Open Graph image. Everything else in the page
 * (scripts, styles, theme bootstrap) stays identical.
 */
import { replaceOnce, setMeta, setTitle } from "@/app/pageHead";

export const SITE_URL = "https://ui-pattern-atlas.pages.dev";

export const ENGLISH_TITLE = "UI Pattern Atlas · UI pattern dictionary";
export const ENGLISH_DESCRIPTION =
  "A UI pattern dictionary with interactive previews, criteria for when to use each pattern, and copy-ready React · TypeScript · Tailwind CSS code.";
const ENGLISH_IMAGE_ALT = `UI Pattern Atlas — ${ENGLISH_DESCRIPTION.replace(/\.$/, "")}`;
export const ENGLISH_URL = `${SITE_URL}/en/`;
export const ENGLISH_OG_IMAGE = `${SITE_URL}/og-image-en.png`;

const META_CONTENT: ReadonlyArray<
  readonly [attribute: "name" | "property", key: string, value: string]
> = [
  ["name", "description", ENGLISH_DESCRIPTION],
  ["property", "og:locale", "en_US"],
  ["property", "og:title", ENGLISH_TITLE],
  ["property", "og:description", ENGLISH_DESCRIPTION],
  ["property", "og:url", ENGLISH_URL],
  ["property", "og:image", ENGLISH_OG_IMAGE],
  ["property", "og:image:alt", ENGLISH_IMAGE_ALT],
  ["name", "twitter:title", ENGLISH_TITLE],
  ["name", "twitter:description", ENGLISH_DESCRIPTION],
  ["name", "twitter:image", ENGLISH_OG_IMAGE],
  ["name", "twitter:image:alt", ENGLISH_IMAGE_ALT],
];

/** Returns the English version of the built `index.html`. Throws if an expected tag is missing. */
export function localizeIndexHtmlForEnglish(html: string): string {
  let result = replaceOnce(html, /<html lang="ko">/, () => '<html lang="en">', "<html lang>");
  result = setTitle(result, ENGLISH_TITLE);
  for (const [attribute, key, value] of META_CONTENT) {
    result = setMeta(result, attribute, key, value);
  }
  return result;
}
