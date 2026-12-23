import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, URL } from "node:url";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { playwright } from "@vitest/browser-playwright";
import { runnerImport, type Plugin } from "vite";
import { configDefaults, defineConfig } from "vitest/config";

// Types only: these modules load at build time through Vite's module runner, since the `@`
// alias they use is defined by this file and cannot resolve while the config itself loads.
import type * as SitemapModule from "@/app/sitemap";
import type * as StaticPagesModule from "@/app/staticPages";

const SRC = fileURLToPath(new URL("./src", import.meta.url));

/** Loads a module under `src` through Vite's module runner, with the `@` alias. */
async function loadSourceModule<T>(path: string): Promise<T> {
  const { module } = await runnerImport<T>(join(SRC, path), {
    configFile: false,
    resolve: { alias: { "@": SRC } },
  });
  return module;
}

/**
 * Writes one HTML file per page and language, each with its own title, description and canonical
 * link, plus a `404.html` per language (see `src/app/staticPages.ts`). Cloudflare Pages serves
 * `patterns/tabs.html` at `/patterns/tabs`; because a `404.html` exists, it answers addresses
 * without a file with that page and a 404 status. Files are written directly, not emitted, so
 * the build log does not list thousands of them.
 */
function staticPages(): Plugin {
  return {
    name: "static-pages",
    apply: "build",
    enforce: "post",
    async writeBundle({ dir }, bundle) {
      const page = bundle["index.html"];
      if (!dir || page?.type !== "asset" || typeof page.source !== "string") {
        this.error("static-pages: built index.html not found");
      }
      const { renderStaticPages } =
        await loadSourceModule<typeof StaticPagesModule>("app/staticPages.ts");
      const files = renderStaticPages(page.source);
      for (const folder of new Set(files.map(({ fileName }) => dirname(join(dir, fileName))))) {
        mkdirSync(folder, { recursive: true });
      }
      for (const { fileName, source } of files) writeFileSync(join(dir, fileName), source);
      this.info(`${files.length} HTML pages`);
    },
  };
}

/**
 * Emits `sitemap.xml` with every page in both languages, from the catalog.
 */
function sitemap(): Plugin {
  return {
    name: "sitemap",
    apply: "build",
    async generateBundle() {
      const { renderSitemap } = await loadSourceModule<typeof SitemapModule>("app/sitemap.ts");
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap() });
    },
  };
}

/**
 * Maps each catalog folder to its pattern category by reading the entry file, so thumbnails
 * can be bundled per category.
 */
function readPatternCategories(): ReadonlyMap<string, string> {
  const root = fileURLToPath(new URL("./src/entities/pattern/catalog", import.meta.url));
  const categories = new Map<string, string>();
  for (const folder of readdirSync(root, { withFileTypes: true })) {
    if (!folder.isDirectory()) continue;
    for (const file of readdirSync(join(root, folder.name))) {
      if (!/^[a-z][A-Za-z]*\.tsx$/.test(file)) continue;
      const source = readFileSync(join(root, folder.name, file), "utf8");
      const category = /^\s*category: "([^"]+)",$/m.exec(source)?.[1];
      if (category) categories.set(folder.name, category);
    }
  }
  return categories;
}

const PATTERN_CATEGORIES = readPatternCategories();

/**
 * One chunk per category for catalog thumbnails: scrolling into a topic fetches its
 * miniatures in one request instead of one per card.
 */
function thumbnailChunkName(moduleId: string): string | null {
  const folder = /catalog[\\/]([^\\/]+)[\\/][^\\/]+Thumbnail\.tsx$/.exec(moduleId)?.[1];
  const category = folder ? PATTERN_CATEGORIES.get(folder) : undefined;
  return category ? `thumbs-${category}` : null;
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticPages(), sitemap()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor",
              test: /node_modules[\\/](?:react|react-dom|react-router|scheduler)[\\/]/,
            },
            { name: thumbnailChunkName, debugName: "thumbnails-by-category" },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": SRC,
      "@storybook-config": fileURLToPath(new URL("./.storybook", import.meta.url)),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          setupFiles: ["./src/test/setup.ts"],
          css: false,
          // Router tests render the whole catalog (about 700 cards) in jsdom: under a second
          // locally, but past the default 5 s on a busy CI runner with coverage on. A real hang
          // still fails, just later.
          testTimeout: 20_000,
          exclude: [...configDefaults.exclude, "**/*.browser.test.{ts,tsx}"],
        },
      },
      {
        // Layout checks need real text measurement, so they run in Chrome. Playwright drives the
        // Chrome already installed on the machine (GitHub's Ubuntu runners ship one), so nothing
        // is downloaded.
        extends: true,
        optimizeDeps: { include: ["react-router"] },
        test: {
          name: "layout",
          include: ["src/**/*.browser.test.{ts,tsx}"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({ launchOptions: { channel: "chrome" } }),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/**/*.stories.{ts,tsx}",
        "src/test/**",
        "src/main.tsx",
        "src/vite-env.d.ts",
      ],
      reporter: ["text", "html", "lcov"],
      // Start just below the measured baseline (~91/85/88/92) and only raise over time.
      thresholds: {
        statements: 85,
        branches: 80,
        functions: 85,
        lines: 85,
      },
    },
  },
});
