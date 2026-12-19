/**
 * Cloudflare Pages Function serving the problem finder at `/api/recommend`: the site's pages
 * post a problem and get what MCP `recommend_patterns` answers. It reads the same catalog
 * snapshot as `/mcp` and counts nothing.
 */
import { assetCatalogLoader, type AssetsBinding } from "@/server/mcp/assetCatalog";
import { handleRecommendRequest } from "@/server/mcp/recommendApi";

interface PagesContext {
  readonly request: Request;
  readonly env: { readonly ASSETS: AssetsBinding };
}

/** Parsed once per isolate; a failed load is retried on the next request. */
const loadCatalog = assetCatalogLoader();

export function onRequest(context: PagesContext): Promise<Response> {
  const { request, env } = context;
  return handleRecommendRequest(request, { loadCatalog: () => loadCatalog(env.ASSETS, request) });
}
