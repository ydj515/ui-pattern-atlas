import { useSyncExternalStore, type ReactNode } from "react";
import { Link, useLocation, type LinkProps } from "react-router";

import { useMessages } from "@/shared/i18n/messages";
import { navLinkClassName, textLinkClassName } from "@/shared/ui/primitives/textLink";

/** A section of a long page, as its table of contents lists it. */
export interface OutlineSection {
  readonly id: string;
  readonly label: string;
}

/** A page the outline links to, such as a similar pattern. */
export interface OutlineLink {
  readonly to: string;
  readonly label: string;
}

/** A link to a section of the current page that keeps its address and query. */
export function SectionLink({
  id,
  ...props
}: Omit<LinkProps, "to" | "id"> & { readonly id: string }) {
  const { pathname, search } = useLocation();
  return <Link to={{ pathname, search, hash: `#${id}` }} {...props} />;
}

/** A section heading's text as a link to the section, with a `#` that shows it can be shared. */
export function SectionAnchor({
  id,
  children,
  markClassName = "text-headword",
}: {
  readonly id: string;
  readonly children: ReactNode;
  /** The size of the `#`; smaller headings pass their own. */
  readonly markClassName?: string;
}) {
  return (
    <SectionLink id={id} className="group inline-flex items-baseline gap-2">
      {children}
      <span
        aria-hidden="true"
        className={`font-sans font-medium group-hover:text-ink ${markClassName} ${navLinkClassName}`}
      >
        #
      </span>
    </SectionLink>
  );
}

function observeSectionPosition(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  window.addEventListener("hashchange", onChange);
  // Lazy-loaded content can move the sections below it without a scroll.
  const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onChange) : null;
  observer?.observe(document.body);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
    window.removeEventListener("hashchange", onChange);
    observer?.disconnect();
  };
}

function getCurrentSection(ids: readonly string[], hash: string) {
  const sections = ids.flatMap((id) => {
    const element = document.getElementById(id);
    return element ? [element] : [];
  });
  const first = sections[0];
  if (!first) return null;

  // Match the browser's anchor landing position, allowing for scroll rounding.
  const anchorTop = (parseFloat(getComputedStyle(first).scrollMarginTop) || 0) + 1;
  const remainingScroll =
    document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
  if (window.scrollY > 0 && remainingScroll <= anchorTop) {
    // Near the end, short sections can share a landing position. Fonts and
    // lazy content may also shift the page slightly after the browser jumps.
    const target = sections.find((section) => `#${section.id}` === hash);
    if (target && target.getBoundingClientRect().top >= anchorTop - 2) return target.id;
    if (remainingScroll <= 1) return sections.at(-1)?.id ?? null;
  }

  let current: string | null = null;
  let currentTop = -Infinity;
  for (const section of sections) {
    const top = section.getBoundingClientRect().top;
    if (top > anchorTop) break;
    // In a shared row, prefer the selected anchor or the first section in reading order.
    if (top > currentTop || `#${section.id}` === hash) {
      current = section.id;
      currentTop = top;
    }
  }
  return current;
}

const ICON_CHEVRON =
  "M7.8 4.8a1 1 0 0 1 1.4 0l4.5 4.5a1 1 0 0 1 0 1.4l-4.5 4.5a1 1 0 0 1-1.4-1.4l3.8-3.8-3.8-3.8a1 1 0 0 1 0-1.4Z";

/**
 * The right rail of a long page on wide screens: its sections, the one being read marked, and
 * below them whatever else the page points to.
 */
export function PageOutline({
  sections,
  children,
}: {
  readonly sections: readonly OutlineSection[];
  readonly children?: ReactNode;
}) {
  const messages = useMessages();
  const { hash } = useLocation();
  const ids = sections.map(({ id }) => id);
  const current = useSyncExternalStore(observeSectionPosition, () => getCurrentSection(ids, hash));
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-8">
        <nav aria-label={messages.detail.sections}>
          <ul className="space-y-2.5 border-l border-rule">
            {sections.map((section) => (
              <li key={section.id}>
                <SectionLink
                  id={section.id}
                  aria-current={current === section.id ? "location" : undefined}
                  className={`-ml-px block border-l border-transparent pl-4 text-caption hover:border-ink aria-[current=location]:border-ink aria-[current=location]:font-semibold aria-[current=location]:text-ink ${navLinkClassName}`}
                >
                  {section.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
        {children}
      </div>
    </aside>
  );
}

/** Links to other pages under the outline, such as similar patterns. */
export function OutlineLinks({
  label,
  links,
}: {
  readonly label: string;
  readonly links: readonly OutlineLink[];
}) {
  if (links.length === 0) return null;
  return (
    <nav aria-label={label} className="mt-8 border-t border-rule pt-6">
      <p className="text-caption text-graphite">{label}</p>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className={`group flex min-h-9 items-center justify-between gap-2 text-body-sm ${navLinkClassName}`}
            >
              {link.label}
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
                className="size-3.5 shrink-0 text-subtle group-hover:text-ink"
              >
                <path d={ICON_CHEVRON} />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** The same links as the rail, as one line at the end of the page on narrow screens. */
export function InlineLinks({
  label,
  links,
}: {
  readonly label: string;
  readonly links: readonly OutlineLink[];
}) {
  if (links.length === 0) return null;
  return (
    <nav
      aria-label={label}
      className="mt-12 flex flex-wrap items-baseline gap-x-3 gap-y-1 border-t border-rule pt-6 lg:hidden"
    >
      <span className="text-caption text-graphite">{label}</span>
      <ul className="flex flex-wrap items-baseline gap-x-3">
        {links.map((link, index) => (
          <li key={link.to} className="flex items-baseline gap-3">
            {index > 0 ? (
              <span aria-hidden="true" className="text-subtle">
                ·
              </span>
            ) : null}
            <Link
              to={link.to}
              className={`inline-flex min-h-11 items-center text-body-sm font-medium ${textLinkClassName}`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
