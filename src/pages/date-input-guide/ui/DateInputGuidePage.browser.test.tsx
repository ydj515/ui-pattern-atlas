import "@/app/styles/global.css";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";

import { DateInputGuidePage } from "@/pages/date-input-guide/ui/DateInputGuidePage";
import { LocaleProvider } from "@/shared/i18n/locale";

it("keeps the booking page in place and the calendar inside it as conditions change", () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    flushSync(() =>
      root.render(
        <MemoryRouter>
          <LocaleProvider locale="en">
            <DateInputGuidePage />
          </LocaleProvider>
        </MemoryRouter>,
      ),
    );
    const click = (element: HTMLElement) => flushSync(() => element.click());
    // Method tabs carry a hidden bold copy of their label; it is not part of the name.
    const labelText = (label: HTMLLabelElement) => {
      const copy = label.cloneNode(true) as HTMLElement;
      copy.querySelectorAll("[aria-hidden]").forEach((node) => node.remove());
      return copy.textContent;
    };
    const byLabel = (text: string) =>
      Array.from(host.querySelectorAll<HTMLInputElement>("input")).find((input) => {
        const label = input.labels?.[0];
        return label !== undefined && labelText(label) === text;
      })!;
    const stage = host.querySelector<HTMLElement>(".h-preview-guide-stacked")!;
    const inner = stage.firstElementChild as HTMLElement;
    const card = inner.firstElementChild as HTMLElement;
    const top = stage.getBoundingClientRect().top;
    const fits = () => {
      expect(stage.getBoundingClientRect().top).toBe(top);
      const padding = parseFloat(getComputedStyle(inner).paddingTop);
      expect(card.getBoundingClientRect().height + 2 * padding).toBeLessThanOrEqual(
        inner.clientHeight + 0.5,
      );
      const calendar = card.querySelector('[role="dialog"]');
      if (calendar) {
        expect(calendar.getBoundingClientRect().bottom).toBeLessThanOrEqual(
          card.getBoundingClientRect().bottom,
        );
      }
    };
    for (const rules of [[], ["Weekends and holidays cost far more", "Some nights sold out"]]) {
      for (const rule of rules) click(byLabel(rule));
      for (const control of ["Calendar", "Date chips", "Typed"]) {
        click(byLabel(control));
        fits();
        const opener = card.querySelector<HTMLElement>('[aria-haspopup="dialog"]');
        if (!opener) continue;
        click(opener);
        // Every month of the year, as six-week months are the tallest.
        const next = () => card.querySelector<HTMLButtonElement>('[aria-label="Next month"]')!;
        while (!next().disabled) {
          fits();
          click(next());
        }
        fits();
      }
    }
  } finally {
    root.unmount();
    host.remove();
  }
});
