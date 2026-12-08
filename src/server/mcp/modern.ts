import {
  ERROR,
  INSTRUCTIONS,
  internalError,
  isRecord,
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
 * MCP 2026-07-28 over Streamable HTTP: no handshake and no session. Every request carries its
 * protocol version and client capabilities in `_meta`, repeats its method (and tool or prompt
 * name) in headers, and is answered on its own.
 * https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http
 */

export const MODERN_PROTOCOL_VERSIONS = ["2026-07-28"] as const;

const META = {
  protocolVersion: "io.modelcontextprotocol/protocolVersion",
  clientCapabilities: "io.modelcontextprotocol/clientCapabilities",
  serverInfo: "io.modelcontextprotocol/serverInfo",
} as const;

/**
 * Lists only change when the site deploys. `public`: nothing here depends on who asks, so
 * shared caches may serve it to anyone.
 */
const CACHE_HINTS = { ttlMs: 60 * 60 * 1000, cacheScope: "public" } as const;

/** Methods whose `params.name` is repeated in the `Mcp-Name` header. */
const NAMED_METHODS: ReadonlySet<string> = new Set(["tools/call", "prompts/get"]);

function isModernVersion(version: unknown): boolean {
  return MODERN_PROTOCOL_VERSIONS.some((modern) => modern === version);
}

/**
 * A request belongs to this era when its header names a modern version or its body carries
 * the per-request protocol version. `initialize` always selects the legacy era.
 */
export function isModernRequest(message: Params, headers: Headers): boolean {
  if (message["method"] === "initialize") return false;
  if (isModernVersion(headers.get("MCP-Protocol-Version"))) return true;
  const params = message["params"];
  const meta = isRecord(params) ? params["_meta"] : undefined;
  return isRecord(meta) && META.protocolVersion in meta;
}

/** Header values that cannot be plain ASCII arrive as `=?base64?…?=`. */
function decodeHeaderValue(value: string): string {
  const encoded = /^=\?base64\?(.*)\?=$/.exec(value)?.[1];
  if (encoded === undefined) return value;
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)));
  } catch {
    throw headerMismatch("Mcp-Name header is not valid base64.");
  }
}

function headerMismatch(message: string): RpcError {
  return new RpcError(ERROR.headerMismatch, `Header mismatch: ${message}`, 400);
}

/** Rejects a request whose headers or `_meta` break the 2026-07-28 rules. */
function validateRequest(
  method: string,
  params: Params,
  headers: Headers,
  supportedVersions: readonly string[],
): void {
  const meta = params["_meta"];
  const version = isRecord(meta) ? meta[META.protocolVersion] : undefined;
  if (!isRecord(meta) || typeof version !== "string")
    throw new RpcError(ERROR.invalidParams, `_meta["${META.protocolVersion}"] is required.`, 400);
  if (!isRecord(meta[META.clientCapabilities]))
    throw new RpcError(
      ERROR.invalidParams,
      `_meta["${META.clientCapabilities}"] is required.`,
      400,
    );

  const headerVersion = headers.get("MCP-Protocol-Version");
  if (headerVersion === null) throw headerMismatch("MCP-Protocol-Version header is missing.");
  if (headerVersion !== version)
    throw headerMismatch(
      `MCP-Protocol-Version header value '${headerVersion}' does not match body value '${version}'`,
    );
  const headerMethod = headers.get("Mcp-Method");
  if (headerMethod !== method)
    throw headerMismatch(
      `Mcp-Method header value '${headerMethod ?? ""}' does not match body value '${method}'`,
    );
  if (NAMED_METHODS.has(method)) {
    const headerName = headers.get("Mcp-Name");
    const name = params["name"];
    if (headerName === null || decodeHeaderValue(headerName) !== name)
      throw headerMismatch(
        `Mcp-Name header value '${headerName ?? ""}' does not match body value '${String(name)}'`,
      );
  }

  if (!isModernVersion(version))
    throw new RpcError(ERROR.unsupportedProtocolVersion, "Unsupported protocol version", 400, {
      supported: supportedVersions,
      requested: version,
    });
}

async function dispatch(
  method: string,
  params: Params,
  context: RequestContext,
  supportedVersions: readonly string[],
): Promise<Record<string, unknown>> {
  if (method === "server/discover")
    return {
      supportedVersions,
      capabilities: { tools: {}, prompts: {} },
      instructions: INSTRUCTIONS,
      ...CACHE_HINTS,
    };
  if (!isSharedMethod(method))
    throw new RpcError(ERROR.methodNotFound, `Method not found: ${method}`, 404);
  const result = await runSharedMethod(method, params, context);
  return method === "tools/list" || method === "prompts/list"
    ? { ...result, ...CACHE_HINTS }
    : result;
}

/**
 * Answers one 2026-07-28 message. `supportedVersions` lists every version this endpoint
 * speaks, both eras, for `server/discover` and version errors.
 */
export async function handleModernMessage(
  message: Params,
  headers: Headers,
  context: RequestContext,
  supportedVersions: readonly string[],
): Promise<HttpAnswer> {
  const method = message["method"];
  const id = message["id"];
  // This revision defines no client notifications over HTTP; accept and ignore any.
  if (typeof method !== "string" || id === undefined) return { status: 202 };
  if (typeof id !== "string" && typeof id !== "number")
    return rpcError(
      null,
      new RpcError(ERROR.invalidRequest, "id must be a string or a number.", 400),
    );
  try {
    const params = readParams(message);
    validateRequest(method, params, headers, supportedVersions);
    const result = await dispatch(method, params, context, supportedVersions);
    return rpcResult(id, {
      ...result,
      resultType: "complete",
      _meta: { [META.serverInfo]: SERVER_INFO },
    });
  } catch (error) {
    if (error instanceof RpcError) return rpcError(id, error);
    return internalError(id, error);
  }
}
