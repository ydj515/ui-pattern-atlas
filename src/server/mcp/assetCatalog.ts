import { MCP_CATALOG_PATH, parseMcpCatalog, type McpCatalog } from "@/server/mcp/catalogSchema";

/**
 * Reads the catalog snapshot that `scripts/export-mcp-catalog.ts` writes into the static assets,
 * for the Pages Functions in `functions/`. Their bundles carry no catalog data.
 */

export interface AssetsBinding {
  readonly fetch: (input: URL) => Promise<Response>;
}

export async function readJsonAsset(
  assets: AssetsBinding,
  request: Request,
  path: string,
): Promise<unknown> {
  const response = await assets.fetch(new URL(path, request.url));
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json"))
    throw new Error(`${path} is not available (${response.status}).`);
  return response.json();
}

/**
 * A loader that parses the catalog once per isolate and loads it again on the next request
 * after a failure.
 */
export function assetCatalogLoader(): (
  assets: AssetsBinding,
  request: Request,
) => Promise<McpCatalog> {
  let catalog: Promise<McpCatalog> | undefined;
  return (assets, request) => {
    catalog ??= readJsonAsset(assets, request, MCP_CATALOG_PATH)
      .then(parseMcpCatalog)
      .catch((error: unknown) => {
        catalog = undefined;
        throw error;
      });
    return catalog;
  };
}
