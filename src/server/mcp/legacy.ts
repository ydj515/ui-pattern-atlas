import {
  ERROR,
  INSTRUCTIONS,
  internalError,
  isSharedMethod,
  readParams,
  rpcError,
  rpcResult,
  RpcError,
  runSharedMethod,
  SERVER_INFO,
  type HttpAnswer,
  type Params,
  type RequestContext,
} from "@/server/mcp/methods";

/**
 * Adapter for clients that still open with `initialize` (MCP 2024-11-05 to 2025-11-25). The
 * server issues no session ID and remembers nothing between requests, which those revisions
 * allow. Remove this file, its routing in `handleMcpRequest.ts` and its tests once legacy
 * requests stay under 5% of `/mcp` traffic for a month or the main clients default to
 * 2026-07-28; docs/mcp-usage.md has the query for that share.
 */

/** Newest first; an unknown requested version gets the newest. */
export const LEGACY_PROTOCOL_VERSIONS = [
  "2025-11-25",
  "2025-06-18",
  "2025-03-26",
  "2024-11-05",
] as const;

function negotiateVersion(requested: unknown): string {
  return (
    LEGACY_PROTOCOL_VERSIONS.find((version) => version === requested) ?? LEGACY_PROTOCOL_VERSIONS[0]
  );
}

async function dispatch(
  method: string,
  params: Params,
  context: RequestContext,
): Promise<Record<string, unknown>> {
  if (method === "initialize")
    return {
      protocolVersion: negotiateVersion(params["protocolVersion"]),
      capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
      serverInfo: SERVER_INFO,
      instructions: INSTRUCTIONS,
    };
  if (method === "ping") return {};
  if (isSharedMethod(method)) return runSharedMethod(method, params, context);
  throw new RpcError(ERROR.methodNotFound, `Method not found: ${method}`);
}

/** Answers one legacy message; notifications and client responses get an empty 202. */
export async function handleLegacyMessage(
  message: Params,
  headers: Headers,
  context: RequestContext,
): Promise<HttpAnswer> {
  const version = headers.get("MCP-Protocol-Version");
  if (version !== null && !LEGACY_PROTOCOL_VERSIONS.some((legacy) => legacy === version))
    return rpcError(
      null,
      new RpcError(ERROR.invalidRequest, `Unsupported protocol version: ${version}`, 400),
    );
  const method = message["method"];
  const id = message["id"];
  if (typeof method !== "string" || id === undefined) return { status: 202 };
  if (typeof id !== "string" && typeof id !== "number")
    return rpcError(
      null,
      new RpcError(ERROR.invalidRequest, "id must be a string or a number.", 400),
    );
  try {
    return rpcResult(id, await dispatch(method, readParams(message), context));
  } catch (error) {
    if (error instanceof RpcError) return rpcError(id, error);
    return internalError(id, error);
  }
}
