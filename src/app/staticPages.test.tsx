import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SITE_URL } from "@/app/englishIndexHtml";
import { setPageHead } from "@/app/pageHead";
import { routes } from "@/app/router/routes";
import { sitemapPaths } from "@/app/sitemap";
import { renderStaticPages } from "@/app/staticPages";
import { LocaleProvider, routerBasename, type Locale } from "@/shared/i18n/locale";
import { MESSAGES } from "@/shared/i18n/messages";

const INDEX_HTML = readFileSync(resolve(import.meta.dirname, "../../index.html"), "utf-8");
const files = new Map(
  renderStaticPages(INDEX_HTML).map(({ fileName, source }) => [fileName, source]),
);

function page(fileName: string): Document {
  const source = files.get(fileName);
  if (!source) throw new Error(`No file: ${fileName}`);
  return new DOMParser().parseFromString(source, "text/html");
}

function meta(doc: Document, selector: string): string | null {
  return doc.head.querySelector(`meta[${selector}]`)?.getAttribute("content") ?? null;
}

const canonical = (doc: Document) =>
  doc.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.head.replaceChildren();
});

describe("static pages", () => {
  it("has a file in both languages for every sitemap address and every fixed route", () => {
    // Cloudflare Pages answers an address without a file with 404.html, so a route missing here
    // would be broken on reload.
    const fixedRoutes = (routes[0]?.children ?? []).flatMap(({ path }) =>
      path && !path.includes(":") && path !== "*" ? [`/${path}`] : [],
    );
    expect(fixedRoutes).toContain("/saved");
    const missing = [...sitemapPaths(), ...fixedRoutes].flatMap((path) => {
      const name = path === "/" ? "index" : path.slice(1);
      return [`${name}.html`, `en/${name}.html`].filter((file) => !files.has(file));
    });
    expect(missing).toEqual([]);
  });

  it("gives each page its own title, description and address", () => {
    const doc = page("patterns/dropdown-menu.html");
    const title = "Dropdown Menu (드롭다운 메뉴) · UI Pattern Atlas";
    const description = meta(doc, 'name="description"');

    expect(doc.title).toBe(title);
    expect(meta(doc, 'property="og:title"')).toBe(title);
    expect(meta(doc, 'name="twitter:title"')).toBe(title);
    expect(description).toBeTruthy();
    expect(description).not.toBe(meta(page("index.html"), 'name="description"'));
    expect(meta(doc, 'property="og:description"')).toBe(description);
    expect(meta(doc, 'name="twitter:description"')).toBe(description);
    expect(meta(doc, 'property="og:url"')).toBe(`${SITE_URL}/patterns/dropdown-menu`);
    expect(canonical(doc)).toBe(`${SITE_URL}/patterns/dropdown-menu`);
    expect(meta(doc, 'name="robots"')).toBeNull();
  });

  it("writes English pages without Korean in the head", () => {
    const korean = [...files].flatMap(([fileName, source]) =>
      fileName.startsWith("en/") && /[가-힣]/.test(source.slice(0, source.indexOf("</head>")))
        ? [fileName]
        : [],
    );
    expect(korean).toEqual([]);
    expect(page("en/patterns/tabs.html").documentElement.lang).toBe("en");
    expect(canonical(page("en/patterns/tabs.html"))).toBe(`${SITE_URL}/en/patterns/tabs`);
  });

  it("points a concept opened under /patterns at its own address", () => {
    expect(canonical(page("patterns/hicks-law.html"))).toBe(`${SITE_URL}/concepts/hicks-law`);
    expect(canonical(page("concepts/hicks-law.html"))).toBe(`${SITE_URL}/concepts/hicks-law`);
  });

  it("keeps the not-found page and personal pages out of search results", () => {
    for (const file of ["404.html", "en/404.html", "saved.html", "side-by-side.html"]) {
      expect(meta(page(file), 'name="robots"'), file).toBe("noindex");
      expect(canonical(page(file)), file).toBeNull();
    }
    expect(meta(page("saved.html"), 'property="og:url"')).toBe(`${SITE_URL}/saved`);
    expect(meta(page("en/guides.html"), 'property="og:url"')).toBe(`${SITE_URL}/en/guides`);
    expect(page("404.html").head.querySelector('meta[property="og:url"]')).toBeNull();
    expect(page("404.html").title).toBe("페이지를 찾을 수 없어요 · UI Pattern Atlas");
  });

  it.each([
    ["ko", "/"],
    ["ko", "/compare"],
    ["ko", "/roadmap"],
    ["ko", "/saved"],
    ["ko", "/side-by-side"],
    ["ko", "/guides/send-money"],
    ["ko", "/patterns/tabs"],
    ["ko", "/concepts/hicks-law"],
    ["ko", "/compare/toast-snackbar"],
    ["ko", "/404"],
    ["en", "/"],
    ["en", "/guides/send-money"],
    ["en", "/patterns/tabs"],
    ["en", "/compare/toast-snackbar"],
  ] as const)(
    "matches the %s title the app renders at %s, and leaves one",
    async (locale, path) => {
      const doc = page(fileFor(locale, path));
      document.head.innerHTML = doc.head.innerHTML;
      const router = createMemoryRouter(routes, {
        basename: routerBasename(locale),
        initialEntries: [locale === "en" ? `/en${path}` : path],
      });
      render(
        <LocaleProvider locale={locale}>
          <RouterProvider router={router} />
        </LocaleProvider>,
      );

      await waitFor(() =>
        expect(document.head.querySelector("title[data-static-head]")).toBeNull(),
      );
      const titles = [...document.head.querySelectorAll("title")].map((tag) => tag.textContent);
      expect(titles).toEqual([doc.title]);
      const links = [...document.head.querySelectorAll('link[rel="canonical"]')];
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        canonical(doc) ? [canonical(doc)] : [],
      );
      const robots = [...document.head.querySelectorAll('meta[name="robots"]')];
      expect(robots.map((tag) => tag.getAttribute("content"))).toEqual(
        canonical(doc) ? [] : ["noindex"],
      );
    },
  );

  it.each([
    ["guides/send-money.html", `${SITE_URL}/guides/send-money`, null],
    ["guides.html", null, "noindex"],
  ])(
    "keeps the search settings of %s when it fails to load, until the app recovers",
    async (file, address, robots) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      document.head.innerHTML = page(file).head.innerHTML;
      const root = routes[0];
      if (!root?.element || !root.errorElement) throw new Error("Root route has no error page");
      const router = createMemoryRouter(
        [
          {
            path: "/",
            element: root.element,
            errorElement: root.errorElement,
            children: [
              { index: true, element: <p>ready</p> },
              { path: "broken", lazy: () => Promise.reject(new Error("chunk failed")) },
            ],
          },
        ],
        { initialEntries: ["/broken"] },
      );
      render(<RouterProvider router={router} />);

      await screen.findByRole("alert");
      const titles = [...document.head.querySelectorAll("title")].map((tag) => tag.textContent);
      expect(titles).toEqual([`${MESSAGES.ko.error.title} · UI Pattern Atlas`]);
      expect(canonical(document)).toBe(address);
      expect(meta(document, 'name="robots"')).toBe(robots);

      await act(() => router.navigate("/"));

      await screen.findByText("ready");
      expect(document.head.querySelectorAll("[data-static-head]")).toHaveLength(0);
      expect(canonical(document)).toBe(`${SITE_URL}/`);
      expect(meta(document, 'name="robots"')).toBeNull();
    },
  );

  it("keeps a title when a page fails after the static one is gone", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    document.head.innerHTML = page("index.html").head.innerHTML;
    const root = routes[0];
    if (!root?.element || !root.errorElement) throw new Error("Root route has no error page");
    const router = createMemoryRouter([
      {
        path: "/",
        element: root.element,
        errorElement: root.errorElement,
        children: [
          { index: true, element: <p>ready</p> },
          { path: "broken", lazy: () => Promise.reject(new Error("chunk failed")) },
        ],
      },
    ]);
    render(<RouterProvider router={router} />);
    await screen.findByText("ready");
    expect(document.head.querySelector("title")).toBeNull();

    await act(() => router.navigate("/broken"));

    await screen.findByRole("alert");
    expect(document.title).toBe(`${MESSAGES.ko.error.title} · UI Pattern Atlas`);
  });
});

function fileFor(locale: Locale, path: string): string {
  return `${locale === "en" ? "en/" : ""}${path === "/" ? "index" : path.slice(1)}.html`;
}

describe("setPageHead", () => {
  it("escapes text and keeps dollar signs", () => {
    const text = `<b> "A & B" $1 $&`;
    const doc = new DOMParser().parseFromString(
      setPageHead(INDEX_HTML, { title: text, description: text }),
      "text/html",
    );
    expect(doc.title).toBe(text);
    expect(meta(doc, 'name="description"')).toBe(text);
  });

  it("fails loudly when index.html loses a tag it rewrites", () => {
    expect(() => setPageHead("<head></head>", { title: "Tabs" })).toThrow(/not found/);
  });
});
