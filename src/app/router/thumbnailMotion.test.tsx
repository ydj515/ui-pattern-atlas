import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { loadCatalogText } from "@/entities/pattern/i18n/catalogText";
import {
  THUMBNAIL_MOTION_ATTRIBUTE,
  THUMBNAIL_MOTION_STORAGE_KEY,
} from "@/features/thumbnail-motion/model/thumbnailMotion";
import { thumbnailMotionStore } from "@/features/thumbnail-motion/model/useThumbnailMotion";
import { LocaleProvider, type Locale } from "@/shared/i18n/locale";

function renderIn(locale: Locale, path: string) {
  const router = createMemoryRouter(routes, {
    basename: locale === "en" ? "/en" : "/",
    initialEntries: [locale === "en" ? `/en${path}` : path],
  });
  render(
    <LocaleProvider locale={locale}>
      <RouterProvider router={router} />
    </LocaleProvider>,
  );
  return router;
}

const root = document.documentElement;

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  return loadCatalogText("en");
});

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  thumbnailMotionStore.reload();
});

describe("pausing catalog thumbnails", () => {
  it("pauses and plays every thumbnail from one keyboard toggle, and remembers it", async () => {
    const user = userEvent.setup();
    const router = renderIn("ko", "/?q=%ED%86%A0%EC%8A%A4%ED%8A%B8");
    const toggle = screen.getByRole("button", { name: "썸네일 멈춤" });
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(root.hasAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe(false);

    toggle.focus();
    await user.keyboard("{Enter}");
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");
    expect(window.localStorage.getItem(THUMBNAIL_MOTION_STORAGE_KEY)).toBe("paused");

    // A new search mounts other thumbnails; the pause is on the page, so they hold still too.
    await act(() => router.navigate("/?q=modal"));
    expect(screen.getByRole("button", { name: "썸네일 멈춤" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");

    await user.click(screen.getByRole("button", { name: "썸네일 멈춤" }));
    expect(root.hasAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe(false);
    expect(window.localStorage.getItem(THUMBNAIL_MOTION_STORAGE_KEY)).toBe("playing");
  });

  it("starts paused after a reload when it was paused before", () => {
    window.localStorage.setItem(THUMBNAIL_MOTION_STORAGE_KEY, "paused");
    thumbnailMotionStore.reload();
    renderIn("ko", "/");
    expect(screen.getByRole("button", { name: "썸네일 멈춤" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(root.getAttribute(THUMBNAIL_MOTION_ATTRIBUTE)).toBe("paused");
  });

  it("shows thumbnails as still when the device asks for reduced motion", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "matchMedia").mockImplementation(
      (query: string) =>
        ({
          matches: query.includes("prefers-reduced-motion: reduce"),
          media: query,
          onchange: null,
          addEventListener: () => {},
          removeEventListener: () => {},
          addListener: () => {},
          removeListener: () => {},
          dispatchEvent: () => false,
        }) satisfies MediaQueryList,
    );
    renderIn("ko", "/");
    const toggle = screen.getByRole("button", { name: "썸네일 멈춤" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(toggle).toHaveAttribute("aria-disabled", "true");
    expect(toggle).toHaveAccessibleDescription(
      "기기의 동작 줄이기 설정에 따라 썸네일이 멈춰 있어요.",
    );
    await user.click(toggle);
    expect(window.localStorage.getItem(THUMBNAIL_MOTION_STORAGE_KEY)).toBeNull();
  });

  it("names the toggle in English", () => {
    renderIn("en", "/");
    expect(screen.getByRole("button", { name: "Pause thumbnails" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });
});
