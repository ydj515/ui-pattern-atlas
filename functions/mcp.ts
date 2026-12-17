/**
 * Cloudflare Pages Function serving the MCP endpoint at `/mcp` (Streamable HTTP, stateless).
 * It reads the catalog snapshot that `scripts/export-mcp-catalog.ts` writes into the static
 * assets, so the function bundle carries no catalog data.
 */
import {
  MCP_CATALOG_PATH,
  mcpSourcePath,
  parseCatalogSources,
  parseMcpCatalog,
  type McpCatalog,
} from "@/server/mcp/catalogSchema";
import { handleMcpRequest } from "@/server/mcp/handleMcpRequest";
import { usageRecorder, type AnalyticsDataset } from "@/server/mcp/usage";

interface Env {
  readonly ASSETS: { readonly fetch: (input: URL) => Promise<Response> };
  /**
   * Workers Analytics Engine dataset for request counts (docs/mcp-usage.md). Bound in the Pages
   * project settings; without it nothing is counted.
   */
  readonly MCP_USAGE?: AnalyticsDataset;
}

interface PagesContext {
  readonly request: Request;
  readonly env: Env;
  readonly waitUntil: (promise: Promise<unknown>) => void;
}

/** Parsed once per isolate; a failed load is retried on the next request. */
let catalog: Promise<McpCatalog> | undefined;

async function readAsset(env: Env, request: Request, path: string): Promise<unknown> {
  const response = await env.ASSETS.fetch(new URL(path, request.url));
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json"))
    throw new Error(`${path} is not available (${response.status}).`);
  return response.json();
}

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const recordUsage = usageRecorder(env.MCP_USAGE, (promise) => context.waitUntil(promise));
  return handleMcpRequest(request, {
    ...(recordUsage ? { recordUsage } : {}),
    loadCatalog: () => {
      catalog ??= readAsset(env, request, MCP_CATALOG_PATH)
        .then(parseMcpCatalog)
        .catch((error: unknown) => {
          catalog = undefined;
          throw error;
        });
      return catalog;
    },
    loadSources: async (slug) =>
      parseCatalogSources(await readAsset(env, request, mcpSourcePath(slug))),
  });
}
