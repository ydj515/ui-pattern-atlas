import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "@/app/styles/global.css";

import { flushSync } from "react-dom";
import { createRoot, type Root } from "react-dom/client";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

/** Vitest's default browser viewport, restored after each test. */
const DEFAULT_VIEWPORT = [414, 896] as const;

const roots: Root[] = [];
afterEach(async () => {
  for (const root of roots.splice(0)) root.unmount();
  document.body.replaceChildren();
  await page.viewport(...DEFAULT_VIEWPORT);
});

function mount(path: string) {
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  roots.push(root);
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  flushSync(() =>
    root.render(
      <LocaleProvider locale="ko">
        <RouterProvider router={router} />
      </LocaleProvider>,
    ),
  );
  return host;
}

async function waitFor<T>(find: () => T | null | undefined): Promise<T> {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const found = find();
    if (found) return found;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error("Timed out waiting for the element");
}

/** Where the first label of the description list demo sits against its value. */
async function firstRow(host: HTMLElement) {
  const term = await waitFor(() => host.querySelector("dt"));
  const details = term.nextElementSibling as HTMLElement;
  const termBox = term.getBoundingClientRect();
  const detailsBox = details.getBoundingClientRect();
  return {
    stacked: detailsBox.top >= termBox.bottom - 1,
    sideBySide: detailsBox.left > termBox.right,
  };
}

describe("demo opened on its own for a viewport frame", () => {
  it("answers to the window's width through the demo's media queries", async () => {
    // The frame holds this page, so its layout at a width is the layout of the frame.
    await page.viewport(375, 700);
    let host = mount("/demo/description-list");
    expect(await firstRow(host)).toEqual({ stacked: true, sideBySide: false });
    for (const root of roots.splice(0)) root.unmount();
    document.body.replaceChildren();

    await page.viewport(1280, 800);
    host = mount("/demo/description-list");
    expect(await firstRow(host)).toEqual({ stacked: false, sideBySide: true });
  });
});

describe("viewport frames on a pattern page", () => {
  it("sizes the frame exactly and scrolls a wide one inside its box on a phone", async () => {
    await page.viewport(375, 812);
    const host = mount("/patterns/modal-dialog");
    const radio = (value: string) =>
      host.querySelector<HTMLInputElement>(`input[type="radio"][value="${value}"]`);
    (await waitFor(() => radio("desktop"))).click();
    const frame = await waitFor(() => host.querySelector("iframe"));
    const box = frame.parentElement as HTMLElement;
    await new Promise((resolve) => requestAnimationFrame(resolve));

    expect(frame.offsetWidth).toBe(1280);
    expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
    // The page itself does not widen; the frame starts scrolled to its middle.
    expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(375);
    expect(box.scrollLeft).toBeGreaterThan(0);
    expect(
      await waitFor(() =>
        host.textContent?.includes("미리보기보다 넓으면 가로로 스크롤해서 볼 수 있어요.")
          ? true
          : null,
      ),
    ).toBe(true);
    // A box that scrolls can be scrolled from the keyboard.
    expect(box.tabIndex).toBe(0);

    radio("tablet")?.click();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(host.querySelector("iframe")?.offsetWidth).toBe(768);
  });

  it("fits a mobile frame on a desktop without sideways scrolling", async () => {
    await page.viewport(1280, 800);
    const host = mount("/patterns/modal-dialog");
    (
      await waitFor(() =>
        host.querySelector<HTMLInputElement>('input[type="radio"][value="mobile"]'),
      )
    ).click();
    const frame = await waitFor(() => host.querySelector("iframe"));
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const box = frame.parentElement as HTMLElement;
    expect(frame.offsetWidth).toBe(375);
    expect(box.scrollWidth).toBe(box.clientWidth);
    expect(box.hasAttribute("tabindex")).toBe(false);
    // Centred in the box.
    const frameBox = frame.getBoundingClientRect();
    const boxRect = box.getBoundingClientRect();
    expect(Math.abs(frameBox.left - boxRect.left - (boxRect.right - frameBox.right))).toBeLessThan(
      2,
    );
  });
});
