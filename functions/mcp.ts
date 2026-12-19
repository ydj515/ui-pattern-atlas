/**
 * Cloudflare Pages Function serving the MCP endpoint at `/mcp` (Streamable HTTP, stateless).
 * It reads the catalog snapshot that `scripts/export-mcp-catalog.ts` writes into the static
 * assets, so the function bundle carries no catalog data.
 */
import { assetCatalogLoader, readJsonAsset, type AssetsBinding } from "@/server/mcp/assetCatalog";
import { mcpSourcePath, parseCatalogSources } from "@/server/mcp/catalogSchema";
import { handleMcpRequest } from "@/server/mcp/handleMcpRequest";
import { usageRecorder, type AnalyticsDataset } from "@/server/mcp/usage";

interface Env {
  readonly ASSETS: AssetsBinding;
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
const loadCatalog = assetCatalogLoader();

export async function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  const recordUsage = usageRecorder(env.MCP_USAGE, (promise) => context.waitUntil(promise));
  return handleMcpRequest(request, {
    ...(recordUsage ? { recordUsage } : {}),
    loadCatalog: () => loadCatalog(env.ASSETS, request),
    loadSources: async (slug) =>
      parseCatalogSources(await readJsonAsset(env.ASSETS, request, mcpSourcePath(slug))),
  });
}
