/** True when the event happens inside a text field, so single-key shortcuts must not fire. */
export function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
  );
}

/** ⌘K on Apple platforms, Ctrl+K elsewhere. */
export function isCommandK(event: KeyboardEvent): boolean {
  return (event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "k";
}

/** Label for the ⌘K shortcut on the visitor's platform. */
export function commandKLabel(): string {
  return /Mac|iPhone|iPad/.test(navigator.userAgent) ? "⌘K" : "Ctrl K";
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Keeps Tab and Shift+Tab inside a modal dialog: from its last control Tab goes back to the
 * first, and from the first Shift+Tab goes to the last. Call it from the dialog's keydown.
 */
export function keepTabInside(event: {
  readonly key: string;
  readonly shiftKey: boolean;
  readonly currentTarget: HTMLElement;
  preventDefault(): void;
}): void {
  if (event.key !== "Tab") return;
  const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (control) => !control.closest("[inert], [hidden]"),
  );
  const first = controls[0];
  const last = controls.at(-1);
  if (!first || !last) {
    event.preventDefault();
    return;
  }
  const active = document.activeElement;
  // Something focused that Tab skips, such as a heading, counts by where it sits.
  const before = (control: HTMLElement) =>
    active !== null &&
    Boolean(active.compareDocumentPosition(control) & Node.DOCUMENT_POSITION_FOLLOWING);
  if (
    event.shiftKey &&
    (active === first || !event.currentTarget.contains(active) || before(first))
  ) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && !before(last)) {
    event.preventDefault();
    first.focus();
  }
}
