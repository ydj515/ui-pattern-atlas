import type { CatalogSources, McpCatalog } from "@/server/mcp/catalogSchema";
import {
  AUDIT_PAGE_PROMPT,
  auditPageMessages,
  MAX_PAGE_LENGTH,
  PLAN_PAGE_PROMPT,
  planPageMessages,
} from "@/server/mcp/prompts";
import { callTool, describeTools } from "@/server/mcp/tools";
import type { UsageEvent } from "@/server/mcp/usage";

/**
 * What both protocol eras share: the server's identity, error codes and the tool and prompt
 * methods. Each era wraps these results in its own envelope (`modern.ts`, `legacy.ts`).
 */

export interface McpBackend {
  readonly loadCatalog: () => Promise<McpCatalog>;
  readonly loadSources: (slug: string) => Promise<CatalogSources | null>;
  /**
   * Counts a request without its arguments (`usage.ts`). Optional: without it nothing is
   * counted. It should return at once; a throw is logged and the answer is unchanged.
   */
  readonly recordUsage?: (event: UsageEvent) => void;
}

export interface RequestContext {
  readonly backend: McpBackend;
  /** Site origin for absolute links in tool results. */
  readonly origin: string;
}

export const SERVER_INFO = {
  name: "ui-pattern-atlas",
  title: "UI Pattern Atlas",
  version: "1.4.5",
};

export const INSTRUCTIONS =
  "Catalog of UI patterns with when to use them, when not to, alternatives, accessibility " +
  "notes and copy-ready React + Tailwind code. To plan a new page or screen, call the plan_page " +
  "tool (or use the plan_page prompt) first and follow the steps and answer format it returns. " +
  "To improve a page that already exists, call the audit_page tool (or prompt) first instead. " +
  "For a single region: search_patterns, get_pattern on the candidates, get_comparison when " +
  "two look alike, get_guide when a user flow guide covers the situation, get_pattern_source " +
  'for the chosen ones. When the user names a problem rather than a region ("users miss the ' +
  'button"), recommend_patterns gives the candidates with when to use and avoid each and the ' +
  "rules to choose. After building with them, review_implementation gives the checks to " +
  "verify the result.";

export const ERROR = {
  parse: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
  internal: -32603,
  headerMismatch: -32020,
  unsupportedProtocolVersion: -32022,
} as const;

export class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
    /** HTTP status of the answer; protocol violations are 400, everything else 200. */
    readonly httpStatus = 200,
    readonly data?: unknown,
  ) {
    super(message);
  }
}

export type JsonRpcId = string | number;

export type Params = Readonly<Record<string, unknown>>;

export function isRecord(value: unknown): value is Params {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** An HTTP answer before CORS and content headers; no body means an empty 202-style reply. */
export interface HttpAnswer {
  readonly status: number;
  readonly body?: unknown;
}

export function rpcResult(id: JsonRpcId, result: unknown): HttpAnswer {
  return { status: 200, body: { jsonrpc: "2.0", id, result } };
}

/**
 * A JSON-RPC error answer. When the request id is unknown (bad JSON, bad id, rejected headers)
 * the `id` member is left out rather than set to null: plain JSON-RPC 2.0 asks for null, but the
 * MCP schema types the error id as an optional string or number, and the MCP SDK rejects null.
 */
export function rpcError(id: JsonRpcId | null, error: RpcError): HttpAnswer {
  return {
    status: error.httpStatus,
    body: {
      jsonrpc: "2.0",
      ...(id === null ? {} : { id }),
      error: {
        code: error.code,
        message: error.message,
        ...(error.data === undefined ? {} : { data: error.data }),
      },
    },
  };
}

/** Turns an unexpected failure into a JSON-RPC internal error without leaking details. */
export function internalError(id: JsonRpcId, cause: unknown): HttpAnswer {
  console.error("MCP request failed", cause);
  return rpcError(id, new RpcError(ERROR.internal, "Internal error."));
}

export function readParams(message: Params): Params {
  const params = message["params"] ?? {};
  if (!isRecord(params)) throw new RpcError(ERROR.invalidParams, "params must be an object.", 400);
  return params;
}

/** The prompts in `prompts/list` order, each with the messages for a page argument. */
const PROMPTS = [
  { prompt: PLAN_PAGE_PROMPT, messages: (page?: string) => planPageMessages(page) },
  { prompt: AUDIT_PAGE_PROMPT, messages: (page?: string) => auditPageMessages({ page }) },
] as const;

/** A `page` a client passes to `prompts/get`, held to the same limit as the tools. */
function readPromptPage(params: Params): string | undefined {
  const args = isRecord(params["arguments"]) ? params["arguments"] : {};
  const page = typeof args["page"] === "string" ? args["page"].trim() : "";
  if (page.length > MAX_PAGE_LENGTH)
    throw new RpcError(
      ERROR.invalidParams,
      `"page" must be at most ${MAX_PAGE_LENGTH} characters.`,
    );
  return page || undefined;
}

export type SharedMethod = "tools/list" | "tools/call" | "prompts/list" | "prompts/get";

export function isSharedMethod(method: string): method is SharedMethod {
  return (
    method === "tools/list" ||
    method === "tools/call" ||
    method === "prompts/list" ||
    method === "prompts/get"
  );
}

/** Runs a tool or prompt method; the result carries no era-specific fields yet. */
export async function runSharedMethod(
  method: SharedMethod,
  params: Params,
  context: RequestContext,
): Promise<Record<string, unknown>> {
  switch (method) {
    case "tools/list":
      return { tools: describeTools() };
    case "tools/call": {
      const name = params["name"];
      const args = params["arguments"] ?? {};
      if (typeof name !== "string" || !isRecord(args))
        throw new RpcError(ERROR.invalidParams, "tools/call needs a name and object arguments.");
      const result = await callTool(name, args, {
        catalog: await context.backend.loadCatalog(),
        loadSources: context.backend.loadSources,
        origin: context.origin,
      });
      if (!result) throw new RpcError(ERROR.invalidParams, `Unknown tool: ${name}`);
      return {
        content: [{ type: "text", text: result.text }],
        ...(result.isError ? { isError: true } : {}),
      };
    }
    case "prompts/list":
      return { prompts: PROMPTS.map(({ prompt }) => prompt) };
    case "prompts/get": {
      const entry = PROMPTS.find(({ prompt }) => prompt.name === params["name"]);
      if (!entry)
        throw new RpcError(ERROR.invalidParams, `Unknown prompt: ${String(params["name"])}`);
      return {
        description: entry.prompt.description,
        messages: entry.messages(readPromptPage(params)),
      };
    }
  }
}
