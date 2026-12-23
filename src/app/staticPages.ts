/**
 * Builds one HTML file per page from the built `index.html`, each with its own <head>.
 *
 * Link previews and some crawlers read the static <head> without running scripts, so every
 * address needs its own title, description and canonical link there. The body stays the empty
 * app shell. With a file for every page, the `404.html` files can answer all other addresses
 * with a real 404 status.
 *
 * Build and test only (`vite.config.ts`): this module loads the English catalog text, which the
 * app must keep out of its first bundle.
 */
import { localizeIndexHtmlForEnglish } from "@/app/englishIndexHtml";
import { setPageHead, type PageHead } from "@/app/pageHead";
import { canonicalUrl, pageUrl } from "@/app/sitemap";
import { PATTERNS } from "@/entities/pattern/catalog";
import { COMPARISON_TOPIC, comparisonSlug } from "@/entities/pattern/catalog/roadmap";
import {
  comparisonTitle,
  loadCatalogText,
  localizePattern,
  roadmapEntryText,
} from "@/entities/pattern/i18n/catalogText";
import { patternPath } from "@/entities/pattern/model/pattern";
import { LOCALES, type Locale } from "@/shared/i18n/locale";
import { MESSAGES } from "@/shared/i18n/messages";
import { GUIDES } from "@/widgets/situation-guide/model/guides";

// Awaited here, not in a function: Vite's module runner closes once this module has loaded.
await loadCatalogText("en");

export interface StaticFile {
  /** Path inside `dist/`. Cloudflare Pages serves `a/b.html` at `/a/b`. */
  readonly fileName: string;
  readonly source: string;
}

interface StaticPage {
  /** Address without the language prefix, or `undefined` for the not-found page. */
  readonly path: string | undefined;
  /** Left out where the page keeps the site's own title and description. */
  readonly title?: string;
  readonly description?: string;
  /** The page's one address, when `path` is another way in. */
  readonly canonicalPath?: string;
}

/** Every page of one language. Titles match what the page components render. */
function staticPages(locale: Locale): readonly StaticPage[] {
  const messages = MESSAGES[locale];
  const comparisonTopic = COMPARISON_TOPIC;
  return [
    { path: "/" },
    {
      path: "/compare",
      title: messages.comparison.title,
      description: messages.comparison.lead,
    },
    { path: "/roadmap", title: messages.roadmap.title, description: messages.roadmap.lead },
    { path: "/saved", title: messages.saved.title, description: messages.saved.intro },
    {
      path: "/side-by-side",
      title: messages.sideBySide.title,
      description: messages.sideBySide.lead,
    },
    // The old guide index; the app sends it on to the catalog's user flow tab.
    { path: "/guides", title: messages.guides.series, description: messages.guides.intro },
    ...GUIDES.map((guide) => {
      const copy = messages[guide.messages];
      return {
        path: guide.path,
        title: copy.entry,
        description: `${copy.title} ${copy.steps.join(" → ")}`,
      };
    }),
    ...PATTERNS.flatMap((entry) => {
      const pattern = localizePattern(entry, locale);
      const page = {
        title: locale === "en" ? pattern.name : `${pattern.name} (${pattern.nameKo})`,
        description: pattern.description,
        canonicalPath: patternPath(pattern),
      };
      // The app moves a concept opened under /patterns, or the reverse, to its own address.
      return [`/patterns/${pattern.slug}`, `/concepts/${pattern.slug}`].map((path) => ({
        ...page,
        path,
      }));
    }),
    ...(comparisonTopic?.entries ?? []).map((pair) => ({
      path: `/compare/${comparisonSlug(pair)}`,
      title: comparisonTitle(pair, locale),
      description: roadmapEntryText(comparisonTopic!, pair, locale).description,
    })),
    { path: undefined, title: messages.notFound.title, description: messages.notFound.body },
  ];
}

function fileNameFor(path: string | undefined, locale: Locale): string {
  const name = path === undefined ? "404" : path === "/" ? "index" : path.slice(1);
  return `${locale === "ko" ? "" : `${locale}/`}${name}.html`;
}

function pageHead(page: StaticPage, locale: Locale): PageHead {
  const canonical = page.path && canonicalUrl(page.canonicalPath ?? page.path, locale);
  return {
    ...(page.title ? { title: `${page.title} · UI Pattern Atlas` } : {}),
    ...(page.description ? { description: page.description } : {}),
    // The not-found page answers any address, so it names none.
    url: canonical || (page.path ? pageUrl(page.path, locale) : null),
    // Pages outside the sitemap have no canonical address and stay out of search results.
    ...(canonical ? { canonical } : { noindex: true }),
  };
}

/** Every HTML file of the site, both languages, from the built Korean `index.html`. */
export function renderStaticPages(indexHtml: string): readonly StaticFile[] {
  return LOCALES.flatMap((locale) => {
    const shell = locale === "en" ? localizeIndexHtmlForEnglish(indexHtml) : indexHtml;
    return staticPages(locale).map((page) => ({
      fileName: fileNameFor(page.path, locale),
      source: setPageHead(shell, pageHead(page, locale)),
    }));
  });
}
