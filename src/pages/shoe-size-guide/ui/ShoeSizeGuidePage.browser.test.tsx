import "@/app/styles/global.css";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";

import { ShoeSizeGuidePage } from "@/pages/shoe-size-guide/ui/ShoeSizeGuidePage";
import { LocaleProvider } from "@/shared/i18n/locale";

it("keeps every size tile in place as stock changes", async () => {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  try {
    flushSync(() =>
      root.render(
        <MemoryRouter>
          <LocaleProvider locale="en">
            <ShoeSizeGuidePage />
          </LocaleProvider>
        </MemoryRouter>,
      ),
    );
    await host.querySelector("img")!.decode();
    const soldOut = Array.from(
      host.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'),
    ).find((input) => input.labels?.[0]?.textContent === "250 mm sold out")!;
    for (const count of [4, 12]) {
      const countButton = Array.from(host.querySelectorAll("button")).find(
        (button) => button.textContent === `${count} sizes`,
      )!;
      flushSync(() => countButton.click());
      const buttons = Array.from(
        host.querySelectorAll<HTMLButtonElement>("fieldset button"),
      ).filter((button) => /^\d{3}/.test(button.textContent ?? ""));
      expect(buttons).toHaveLength(count);
      const size250 = buttons.find((button) => button.textContent?.startsWith("250"))!;
      flushSync(() => size250.click());
      const boxes = () => buttons.map((button) => button.getBoundingClientRect().toJSON());
      const stockButton = (label: string) =>
        Array.from(host.querySelectorAll("button")).find((button) => button.textContent === label)!;
      // Each size count starts from the low-stock view, so the switch below really changes it.
      flushSync(() => stockButton("3 or fewer").click());
      const available = boxes();
      const allStock = stockButton("All quantities");
      expect(allStock).toHaveAttribute("aria-pressed", "false");
      flushSync(() => allStock.click());
      expect(allStock).toHaveAttribute("aria-pressed", "true");
      expect(boxes()).toEqual(available);
      flushSync(() => soldOut.click());
      expect(size250.disabled).toBe(true);
      expect(boxes()).toEqual(available);
      flushSync(() => soldOut.click());
      expect(size250.disabled).toBe(false);
      expect(boxes()).toEqual(available);
    }
  } finally {
    root.unmount();
    host.remove();
  }
});
