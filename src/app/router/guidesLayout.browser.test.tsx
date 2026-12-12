import "@/app/styles/global.css";
import type { ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";

import { DeleteConfirmationGuidePage } from "@/pages/delete-confirmation-guide/ui/DeleteConfirmationGuidePage";
import { ListLoadingGuidePage } from "@/pages/list-loading-guide/ui/ListLoadingGuidePage";
import { OnboardingGuidePage } from "@/pages/onboarding-guide/ui/OnboardingGuidePage";
import { PlaylistOrderGuidePage } from "@/pages/playlist-order-guide/ui/PlaylistOrderGuidePage";
import { PhotoUploadGuidePage } from "@/pages/photo-upload-guide/ui/PhotoUploadGuidePage";
import { SignInCodeGuidePage } from "@/pages/sign-in-code-guide/ui/SignInCodeGuidePage";
import { SignupGuidePage } from "@/pages/signup-guide/ui/SignupGuidePage";
import { TransferGuidePage } from "@/pages/transfer-guide/ui/TransferGuidePage";
import { LocaleProvider } from "@/shared/i18n/locale";

const PAGES: readonly [string, ComponentType][] = [
  ["transfer", TransferGuidePage],
  ["photo upload", PhotoUploadGuidePage],
  ["sign-in code", SignInCodeGuidePage],
  ["playlist order", PlaylistOrderGuidePage],
  ["onboarding", OnboardingGuidePage],
  ["sign-up", SignupGuidePage],
  ["delete confirmation", DeleteConfirmationGuidePage],
  ["list loading", ListLoadingGuidePage],
];

it.each(PAGES)(
  "keeps the %s page in place and inside its stage for every condition and method",
  (_, Page) => {
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    try {
      flushSync(() =>
        root.render(
          <MemoryRouter>
            <LocaleProvider locale="en">
              <Page />
            </LocaleProvider>
          </MemoryRouter>,
        ),
      );
      const click = (element: HTMLElement) => flushSync(() => element.click());
      const stage = host.querySelector<HTMLElement>(".h-preview-guide-stacked")!;
      const inner = stage.firstElementChild as HTMLElement;
      const card = inner.firstElementChild as HTMLElement;
      const top = stage.getBoundingClientRect().top;
      const segments = Array.from(
        host.querySelectorAll<HTMLButtonElement>("fieldset [role=group] button"),
      );
      const checkboxes = () =>
        Array.from(host.querySelectorAll<HTMLInputElement>('fieldset input[type="checkbox"]'));
      const methods = Array.from(host.querySelectorAll<HTMLInputElement>('input[type="radio"]'));
      // A selected tab turns bold; it must not grow, or the tab row can wrap in another font.
      const tabWidths = () =>
        methods.map((method) => method.nextElementSibling!.getBoundingClientRect().width);
      const widths = tabWidths();
      expect(segments.length).toBeGreaterThan(1);
      for (const segment of segments) {
        click(segment);
        for (const on of [false, true]) {
          for (const box of checkboxes()) if (!box.disabled && box.checked !== on) click(box);
          for (const method of methods) {
            click(method);
            const where = `${segment.textContent} · ${on ? "all on" : "all off"} · ${method.value}`;
            expect(stage.getBoundingClientRect().top, where).toBe(top);
            tabWidths().forEach((width, index) =>
              expect(Math.abs(width - widths[index]!), `${where} · tab ${index}`).toBeLessThan(0.5),
            );
            const padding = parseFloat(getComputedStyle(inner).paddingTop);
            expect(card.getBoundingClientRect().height + 2 * padding, where).toBeLessThanOrEqual(
              inner.clientHeight + 0.5,
            );
          }
        }
      }
    } finally {
      root.unmount();
      host.remove();
    }
  },
);
