/**
 * Rewrites tags in the <head> of the built `index.html`, as text, so the rest of the page stays
 * byte for byte what Vite built.
 */

/**
 * Marks head tags that only serve readers without scripts. The app renders its own title,
 * canonical link and robots tag per page, so it removes these once it has rendered
 * (`removeStaticHead`).
 */
const STATIC_HEAD = "data-static-head";

export interface PageHead {
  readonly title?: string;
  readonly description?: string;
  /** The address link previews name (`og:url`); `null` removes the tag. */
  readonly url?: string | null;
  readonly canonical?: string;
  readonly noindex?: boolean;
}

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
  return escapeText(value).replace(/"/g, "&quot;");
}

/** Throws when the tag is missing, so an edit to index.html cannot silently drop the rewrite. */
export function replaceOnce(
  html: string,
  pattern: RegExp,
  replacement: (...groups: string[]) => string,
  label: string,
): string {
  if (!pattern.test(html)) throw new Error(`index.html: ${label} not found`);
  // A function, so a "$" in the text is not read as a replacement pattern.
  return html.replace(pattern, (_match, ...groups: string[]) => replacement(...groups));
}

export function setTitle(html: string, title: string): string {
  return replaceOnce(
    html,
    /(<title[^>]*>)[^<]*<\/title>/,
    (open) => `${open}${escapeText(title)}</title>`,
    "<title>",
  );
}

export function setMeta(
  html: string,
  attribute: "name" | "property",
  key: string,
  value: string,
): string {
  return replaceOnce(
    html,
    new RegExp(`(<meta\\s+${attribute}="${key.replace(/[.:]/g, "\\$&")}"\\s+content=")[^"]*(")`),
    (before, after) => `${before}${escapeAttribute(value)}${after}`,
    `meta ${key}`,
  );
}

/** Gives the page its own title, description, address and link preview text. */
export function setPageHead(html: string, head: PageHead): string {
  let result = html;
  if (head.title) {
    result = setTitle(result, head.title);
    result = setMeta(result, "property", "og:title", head.title);
    result = setMeta(result, "name", "twitter:title", head.title);
  }
  if (head.description) {
    result = setMeta(result, "name", "description", head.description);
    result = setMeta(result, "property", "og:description", head.description);
    result = setMeta(result, "name", "twitter:description", head.description);
  }
  if (head.url) result = setMeta(result, "property", "og:url", head.url);
  if (head.url === null) {
    result = replaceOnce(result, /\s*<meta\s+property="og:url"[^>]*>/, () => "", "meta og:url");
  }
  const added: string[] = [];
  if (head.canonical) {
    added.push(`<link rel="canonical" href="${escapeAttribute(head.canonical)}" ${STATIC_HEAD} />`);
  }
  if (head.noindex) added.push(`<meta name="robots" content="noindex" ${STATIC_HEAD} />`);
  return replaceOnce(
    result,
    /(\s*)<\/head>/,
    (space) => `${added.map((tag) => `\n    ${tag}`).join("")}${space}</head>`,
    "</head>",
  );
}

/** Removes the static title, canonical link and robots tag after the app renders its own. */
export function removeStaticHead(): void {
  for (const tag of document.head.querySelectorAll(`[${STATIC_HEAD}]`)) tag.remove();
}

/**
 * Removes only the static title, for the error view. The canonical link and robots tag still
 * describe the address, so a page that fails to load once is neither dropped from search results
 * nor, if it was kept out, let in.
 */
export function removeStaticTitle(): void {
  document.head.querySelector(`title[${STATIC_HEAD}]`)?.remove();
}
