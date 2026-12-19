import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { beforeAll, describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { loadCatalogText } from "@/entities/pattern/i18n/catalogText";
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

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  return loadCatalogText("en");
});

describe("new patterns page", () => {
  it("lists each release with its date, new patterns and GitHub release", () => {
    renderIn("ko", "/new");
    expect(screen.getByRole("heading", { level: 1, name: "새로 추가된 패턴" })).toBeVisible();

    const release = screen.getByRole("region", { name: /^v1\.4\.1\b/ });
    expect(within(release).getByText("새 패턴 26개")).toBeVisible();
    expect(within(release).getByText("2026년 12월 18일")).toHaveAttribute("datetime", "2026-12-18");
    expect(within(release).getAllByRole("listitem")).toHaveLength(26);
    expect(within(release).getByRole("link", { name: "v1.4.1 릴리스 노트" })).toHaveAttribute(
      "href",
      "https://github.com/ydj515/ui-pattern-atlas/releases/tag/v1.4.1",
    );

    const quiet = screen.getByRole("region", { name: /^v1\.4\.2\b/ });
    expect(within(quiet).getByText("이 릴리스에는 새 패턴이 없어요.")).toBeVisible();
    expect(within(quiet).queryByRole("listitem")).toBeNull();
    expect(screen.queryByRole("region", { name: /^v1\.0\.0/ })).toBeNull();
  });

  it("opens a new pattern in the current language", async () => {
    const user = userEvent.setup();
    const router = renderIn("en", "/new");
    const release = screen.getByRole("region", { name: /^v1\.4\.1\b/ });
    expect(within(release).getByText("26 new patterns")).toBeVisible();
    expect(within(release).getByText("December 18, 2026")).toBeVisible();
    await user.click(within(release).getByRole("link", { name: /^Flowchart/ }));
    expect(router.state.location.pathname).toBe("/en/patterns/flowchart");
    expect(await screen.findByRole("heading", { level: 1, name: /Flowchart/ })).toBeVisible();
  });

  it("is linked from the catalog under the search field", async () => {
    const user = userEvent.setup();
    const router = renderIn("ko", "/");
    await user.click(screen.getByRole("link", { name: "v1.4.1에서 새 패턴 26개" }));
    expect(router.state.location.pathname).toBe("/new");
  });
});
