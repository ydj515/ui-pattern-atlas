import { Link, useLocation } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { localizePattern } from "@/entities/pattern/i18n/catalogText";
import { patternHeadword } from "@/entities/pattern/model/pattern";
import {
  COMPARE_LIMIT,
  COMPARE_MINIMUM,
  isComparePath,
  compareHref,
} from "@/features/compare-patterns/model/compareSelection";
import { useCompareSelection } from "@/features/compare-patterns/model/useCompareSelection";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Button, buttonClassName } from "@/shared/ui/primitives/Button";

/**
 * The patterns picked so far, pinned to the bottom of every page but the comparison itself, with
 * a way to take each out, clear them, and open the comparison once two are picked. It leaves the
 * bottom-right corner to the back-to-top button.
 */
export function CompareTray() {
  const locale = useLocale();
  const messages = useMessages();
  const { pathname } = useLocation();
  const { selection, remove, clear } = useCompareSelection();
  if (selection.length === 0 || isComparePath(pathname)) return null;
  const left = COMPARE_MINIMUM - selection.length;
  return (
    <>
      {/* Room to scroll the footer out from under the tray. */}
      <div aria-hidden="true" className="h-32" />
      <section
        aria-labelledby="compare-tray-heading"
        className="fixed bottom-[calc(1rem_+_env(safe-area-inset-bottom))] left-4 right-20 z-20 rounded-surface border border-rule-strong bg-paper px-3 py-2 shadow-overlay sm:right-24 lg:left-1/2 lg:right-auto lg:w-max lg:max-w-page lg:-translate-x-1/2"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <h2 id="compare-tray-heading" className="text-caption font-medium whitespace-nowrap">
            {messages.sideBySide.tray}{" "}
            <span className="text-graphite">
              {selection.length}/{COMPARE_LIMIT}
            </span>
          </h2>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
            <Button onClick={clear}>{messages.sideBySide.clear}</Button>
            {left > 0 ? (
              <p className="text-caption text-graphite">{messages.sideBySide.needMore(left)}</p>
            ) : (
              <Link to={compareHref(selection)} className={buttonClassName("primary")}>
                {messages.sideBySide.compareNow}
              </Link>
            )}
          </div>
        </div>
        <ul className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
          {selection.map((slug) => {
            const pattern = findPatternBySlug(slug);
            if (!pattern) return null;
            const name = patternHeadword(localizePattern(pattern, locale), locale);
            return (
              <li
                key={slug}
                className="flex shrink-0 items-center rounded-control bg-field pl-2.5 text-body-sm whitespace-nowrap"
              >
                {name}
                <button
                  type="button"
                  aria-label={messages.sideBySide.remove(name)}
                  title={messages.sideBySide.remove(name)}
                  onClick={() => remove(slug)}
                  className={`${buttonClassName("icon")} size-8`}
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                    className="size-4"
                  >
                    <path d="M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
