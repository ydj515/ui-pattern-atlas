/**
 * Writes the catalog snapshot for the MCP endpoint (`functions/mcp.ts`) into `dist/mcp/`.
 * Runs after `vite build`; a Vite module runner loads the catalog with the same aliases,
 * `import.meta.glob` and `?raw` handling as the app, and stays open until every lazily
 * imported guide and source has loaded.
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { createServer, createServerModuleRunner } from "vite";

import type * as BuildCatalog from "@/server/mcp/buildCatalog";

const root = fileURLToPath(new URL("..", import.meta.url));
const outDir = join(root, "dist", "mcp");

const server = await createServer({
  root,
  configFile: false,
  logLevel: "warn",
  appType: "custom",
  server: { middlewareMode: true, ws: false },
  resolve: { alias: { "@": join(root, "src") } },
});
const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
let catalog: Awaited<ReturnType<typeof BuildCatalog.buildMcpCatalog>>;
let sources: Awaited<ReturnType<typeof BuildCatalog.buildMcpSources>>;
try {
  const module: typeof BuildCatalog = await runner.import("/src/server/mcp/buildCatalog.ts");
  catalog = await module.buildMcpCatalog();
  sources = await module.buildMcpSources();
} finally {
  await runner.close();
  await server.close();
}

await rm(outDir, { recursive: true, force: true });
await mkdir(join(outDir, "sources"), { recursive: true });
await writeFile(join(outDir, "catalog.json"), JSON.stringify(catalog));
await Promise.all(
  sources.map((entry) =>
    writeFile(join(outDir, "sources", `${entry.slug}.json`), JSON.stringify(entry)),
  ),
);

console.log(
  `MCP catalog: ${catalog.patterns.length} patterns, ${catalog.topics.length} topics, ` +
    `${catalog.comparisons.length} comparisons, ${sources.length} source files → dist/mcp/`,
);
