import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { loadCatalogText } from "@/entities/pattern/i18n/catalogText";
import {
  FAVORITES_STORAGE_KEY,
  RECENT_STORAGE_KEY,
} from "@/features/save-patterns/model/savedPatterns";
import { savedPatternsStore } from "@/features/save-patterns/model/useSavedPatterns";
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

/** Starts a fresh page load: storage as it is now, read again. */
function reload() {
  savedPatternsStore.reload();
}

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  return loadCatalogText("en");
});

afterEach(() => {
  window.localStorage.clear();
  reload();
});

describe("saving patterns", () => {
  it("saves from a card without opening it, as a control of its own", async () => {
    const router = renderIn("ko", "/?q=%ED%86%A0%EC%8A%A4%ED%8A%B8");
    const star = screen.getByRole("button", { name: "토스트 즐겨찾기" });
    const card = screen.getByRole("link", { name: /^토스트 Toast/ });
    // The star is a sibling of the card link, so each is focused and announced on its own.
    expect(card.contains(star)).toBe(false);
    expect(star).toHaveAttribute("aria-pressed", "false");

    star.focus();
    await userEvent.keyboard("{Enter}");
    expect(star).toHaveAttribute("aria-pressed", "true");
    expect(router.state.location.pathname).toBe("/");
    expect(JSON.parse(window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "")).toEqual(["toast"]);
  });

  it("shows the same saved state on the pattern page, and after a reload", async () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '["toast"]');
    reload();
    renderIn("ko", "/patterns/toast");
    const toggle = await screen.findByRole("button", { name: "즐겨찾기" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    reload();
    expect(screen.getByRole("button", { name: "즐겨찾기" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("lists saved and recently viewed patterns, newest first and once each", async () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '["modal-dialog","toast"]');
    window.localStorage.setItem(RECENT_STORAGE_KEY, '["tabs","toast","tabs"]');
    reload();
    renderIn("ko", "/saved");
    expect(screen.getByRole("heading", { level: 1, name: "저장한 패턴" })).toBeInTheDocument();

    const favorites = within(screen.getByRole("list", { name: "즐겨찾기" }));
    expect(favorites.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/patterns/modal-dialog",
      "/patterns/toast",
    ]);
    const recent = within(screen.getByRole("list", { name: "최근 본 패턴" }));
    expect(recent.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/patterns/tabs",
      "/patterns/toast",
    ]);

    // Removing a favorite here takes it off the list.
    await userEvent.click(favorites.getByRole("button", { name: "토스트 즐겨찾기" }));
    expect(
      within(screen.getByRole("list", { name: "즐겨찾기" }))
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/patterns/modal-dialog"]);

    await userEvent.click(screen.getByRole("button", { name: "최근 본 기록 지우기" }));
    expect(screen.queryByRole("list", { name: "최근 본 패턴" })).toBeNull();
    expect(screen.getByText("아직 열어 본 패턴이 없어요.")).toBeInTheDocument();
  });

  it("puts the pattern just opened first in recently viewed", async () => {
    const router = renderIn("ko", "/patterns/tabs");
    await screen.findByRole("button", { name: "즐겨찾기" });
    await router.navigate("/patterns/toast");
    await screen.findByRole("heading", { level: 1, name: /토스트/ });
    await router.navigate("/patterns/tabs");
    await screen.findByRole("heading", { level: 1, name: /탭/ });
    await router.navigate("/saved");
    const recent = within(await screen.findByRole("list", { name: "최근 본 패턴" }));
    expect(recent.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/patterns/tabs",
      "/patterns/toast",
    ]);
  });

  it("explains empty lists and still opens with damaged or unknown stored values", () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, "{broken");
    window.localStorage.setItem(RECENT_STORAGE_KEY, '["no-such-pattern"]');
    reload();
    renderIn("ko", "/saved");
    expect(
      screen.getByText("아직 저장한 패턴이 없어요. 카드나 패턴 페이지의 별을 눌러 저장하세요."),
    ).toBeInTheDocument();
    expect(screen.getByText("아직 열어 본 패턴이 없어요.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "패턴 둘러보기" })).toHaveAttribute("href", "/");
  });

  it("shares the list with English pages and names the patterns in English", async () => {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, '["toast"]');
    reload();
    renderIn("en", "/saved");
    expect(screen.getByRole("heading", { level: 1, name: "Saved patterns" })).toBeInTheDocument();
    const favorites = within(screen.getByRole("list", { name: "Saved" }));
    expect(favorites.getByRole("link", { name: /^Toast/ })).toHaveAttribute(
      "href",
      "/en/patterns/toast",
    );
    expect(favorites.getByRole("button", { name: "Save Toast" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("You have not opened a pattern yet.")).toBeInTheDocument();
  });

  it("links the saved patterns from the header", () => {
    renderIn("ko", "/");
    expect(screen.getByRole("link", { name: "저장한 패턴" })).toHaveAttribute("href", "/saved");
  });
});
