import { handleLegacyMessage, LEGACY_PROTOCOL_VERSIONS } from "@/server/mcp/legacy";
import {
  ERROR,
  isRecord,
  rpcError,
  RpcError,
  type HttpAnswer,
  type McpBackend,
} from "@/server/mcp/methods";
import {
  handleModernMessage,
  isModernRequest,
  MODERN_PROTOCOL_VERSIONS,
} from "@/server/mcp/modern";
import { describeUsage, invalidRequestUsage, type UsageEvent } from "@/server/mcp/usage";

export type { McpBackend } from "@/server/mcp/methods";

/**
 * HTTP entry of the MCP endpoint (Streamable HTTP, JSON responses only). Requests in the
 * 2026-07-28 shape go to `modern.ts`; `initialize` and other requests without per-request
 * metadata go to the legacy adapter in `legacy.ts`.
 */

/** Every version the endpoint speaks, newest first. */
export const SUPPORTED_PROTOCOL_VERSIONS: readonly string[] = [
  ...MODERN_PROTOCOL_VERSIONS,
  ...LEGACY_PROTOCOL_VERSIONS,
];

/** Larger bodies are not MCP traffic this server expects. */
const MAX_BODY_BYTES = 64 * 1024;

/**
 * Browser pages allowed to call the endpoint besides the site itself: tools such as the MCP
 * Inspector run on localhost. Requests without an Origin header (CLI and server-side
 * clients) are always allowed.
 */
const LOCAL_ORIGIN = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?$/;

const ALLOWED_HEADERS = [
  "Content-Type",
  "Accept",
  "MCP-Protocol-Version",
  "Mcp-Method",
  "Mcp-Name",
  "Mcp-Session-Id",
].join(", ");

/**
 * The page origin to echo in CORS headers, null when the request has no Origin header, or
 * false when the origin is not allowed. Rejecting unknown origins is the DNS-rebinding
 * guard every MCP revision requires.
 */
function checkOrigin(request: Request): string | null | false {
  const origin = request.headers.get("Origin");
  if (origin === null) return null;
  return origin === new URL(request.url).origin || LOCAL_ORIGIN.test(origin) ? origin : false;
}

function corsHeaders(origin: string | null): Record<string, string> {
  if (origin === null) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": ALLOWED_HEADERS,
    Vary: "Origin",
  };
}

function toResponse(answer: HttpAnswer, origin: string | null): Response {
  if (answer.body === undefined)
    return new Response(null, { status: answer.status, headers: corsHeaders(origin) });
  return new Response(JSON.stringify(answer.body), {
    status: answer.status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
  });
}

function badRequest(code: number, message: string, status = 400): HttpAnswer {
  return rpcError(null, new RpcError(code, message, status));
}

/**
 * The body as UTF-8 text, or null as soon as it passes `limit` bytes. Reading chunk by chunk
 * stops an oversized POST before it is buffered whole; Content-Length alone would miss chunked
 * bodies, and Workers isolates have far less memory than the largest body Cloudflare accepts.
 */
async function readBodyWithin(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  if (request.body === null) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let chunk = await reader.read();
  while (!chunk.done) {
    size += chunk.value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(chunk.value);
    chunk = await reader.read();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of chunks) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

/** Counting must never change or fail the answer. */
function recordUsage(backend: McpBackend, event: () => UsageEvent): void {
  if (!backend.recordUsage) return;
  try {
    backend.recordUsage(event());
  } catch (error) {
    console.error("MCP usage was not recorded", error);
  }
}

/** Handles an HTTP request to the MCP endpoint. */
export async function handleMcpRequest(request: Request, backend: McpBackend): Promise<Response> {
  const origin = checkOrigin(request);
  if (origin === false)
    return toResponse(badRequest(ERROR.invalidRequest, "Origin not allowed.", 403), null);
  if (request.method === "OPTIONS")
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (request.method !== "POST")
    return new Response("This MCP endpoint accepts POST only.", {
      status: 405,
      headers: { ...corsHeaders(origin), Allow: "POST, OPTIONS" },
    });

  const invalid = (answer: HttpAnswer) => {
    recordUsage(backend, () => invalidRequestUsage(answer.status));
    return toResponse(answer, origin);
  };
  const body = await readBodyWithin(request, MAX_BODY_BYTES);
  if (body === null)
    return invalid(badRequest(ERROR.invalidRequest, "Request body is too large.", 413));

  let message: unknown;
  try {
    message = JSON.parse(body);
  } catch {
    return invalid(badRequest(ERROR.parse, "Body is not valid JSON."));
  }
  if (!isRecord(message) || message["jsonrpc"] !== "2.0")
    return invalid(badRequest(ERROR.invalidRequest, "Expected a single JSON-RPC 2.0 message."));

  const context = { backend, origin: new URL(request.url).origin };
  const modern = isModernRequest(message, request.headers);
  const answer = modern
    ? await handleModernMessage(message, request.headers, context, SUPPORTED_PROTOCOL_VERSIONS)
    : await handleLegacyMessage(message, request.headers, context);
  recordUsage(backend, () =>
    describeUsage(message, request.headers, modern, answer.status, answer.body),
  );
  return toResponse(answer, origin);
}
