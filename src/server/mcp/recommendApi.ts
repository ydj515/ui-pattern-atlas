import type { McpCatalog } from "@/server/mcp/catalogSchema";
import { readBodyWithin } from "@/server/mcp/readBody";
import { callTool } from "@/server/mcp/tools";
import { MAX_PROBLEM_LENGTH } from "@/shared/api/recommendations";

/**
 * HTTP entry of the site's problem finder: `POST /api/recommend` with
 * `{ "problem": "...", "language": "ko" | "en", "limit"?: n }` answers with what MCP
 * `recommend_patterns` returns for the same arguments. Only the site's own pages may call it,
 * and nothing is stored or counted.
 */

export interface RecommendBackend {
  readonly loadCatalog: () => Promise<McpCatalog>;
}

/** A problem of 500 characters with JSON around it fits well inside this. */
const MAX_BODY_BYTES = 8 * 1024;

function answer(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      // Problems are personal enough not to keep in a shared cache.
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function failure(status: number, message: string, headers?: Record<string, string>): Response {
  return answer(status, { error: message }, headers);
}

/** Only `problem`, `language` and `limit` pass to the tool; anything else is dropped. */
function readArguments(body: unknown): Record<string, unknown> | string {
  if (typeof body !== "object" || body === null || Array.isArray(body))
    return "The body must be a JSON object.";
  const { problem, language, limit } = body as Record<string, unknown>;
  if (typeof problem !== "string" || !problem.trim()) return '"problem" is required.';
  if (problem.length > MAX_PROBLEM_LENGTH)
    return `"problem" must be at most ${MAX_PROBLEM_LENGTH} characters.`;
  return {
    problem: problem.trim(),
    ...(language === undefined ? {} : { language }),
    ...(limit === undefined ? {} : { limit }),
  };
}

export async function handleRecommendRequest(
  request: Request,
  backend: RecommendBackend,
): Promise<Response> {
  if (request.method !== "POST")
    return failure(405, "Use POST with a JSON body.", { Allow: "POST" });
  // Pages on other sites may not use it; requests without an Origin header (curl) may.
  const origin = request.headers.get("Origin");
  if (origin !== null && origin !== new URL(request.url).origin)
    return failure(403, "Only the site's own pages may call this endpoint.");
  if (!request.headers.get("Content-Type")?.includes("application/json"))
    return failure(415, "Send the body as application/json.");

  // Read chunk by chunk and stop at the limit, as /mcp does, rather than buffering it whole.
  const text = await readBodyWithin(request, MAX_BODY_BYTES);
  if (text === null) return failure(413, "The request body is too large.");
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return failure(400, "The body is not valid JSON.");
  }
  const args = readArguments(body);
  if (typeof args === "string") return failure(400, args);

  let catalog: McpCatalog;
  try {
    catalog = await backend.loadCatalog();
  } catch {
    return failure(503, "The catalog is not available right now. Try again shortly.");
  }
  const result = await callTool("recommend_patterns", args, {
    catalog,
    loadSources: () => Promise.resolve(null),
    origin: new URL(request.url).origin,
  });
  if (!result) return failure(500, "recommend_patterns is not available.");
  if (result.isError) return failure(400, result.text);
  return new Response(result.text, {
    status: 200,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}
