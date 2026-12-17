import { LEGACY_PROTOCOL_VERSIONS } from "@/server/mcp/legacy";
import { isRecord } from "@/server/mcp/methods";
import { MODERN_PROTOCOL_VERSIONS } from "@/server/mcp/modern";
import { AUDIT_PAGE_PROMPT, PLAN_PAGE_PROMPT } from "@/server/mcp/prompts";
import { TOOLS } from "@/server/mcp/tools";

/**
 * One `/mcp` request reduced to values from fixed lists, so usage can be counted without
 * keeping what people asked. Tool arguments (`query`, `page`, `goal`, `slug`…), IP addresses
 * and User-Agent strings never reach it: anything outside a known list becomes "other".
 * See docs/mcp-usage.md for where it is stored and how to query it.
 */
export interface UsageEvent {
  /** `legacy` for clients that open with `initialize`, `invalid` when the body was unusable. */
  readonly generation: "modern" | "legacy" | "invalid";
  readonly protocolVersion: string;
  readonly method: string;
  /** Tool or prompt name for `tools/call` and `prompts/get`, else "". */
  readonly name: string;
  /** `tool_error` is a tool result with `isError`; `rpc_error` a JSON-RPC error. */
  readonly outcome: "ok" | "tool_error" | "rpc_error" | "notification";
  readonly status: number;
  /** For search_patterns only: how many results, and the kind and language asked for. */
  readonly results: "" | "0" | "1-3" | "4+";
  readonly kind: string;
  readonly language: string;
}

export type RecordUsage = (event: UsageEvent) => void;

const OTHER = "other";

const VERSIONS: ReadonlySet<string> = new Set([
  ...MODERN_PROTOCOL_VERSIONS,
  ...LEGACY_PROTOCOL_VERSIONS,
]);

const METHODS: ReadonlySet<string> = new Set([
  "initialize",
  "ping",
  "server/discover",
  "tools/list",
  "tools/call",
  "prompts/list",
  "prompts/get",
  "notifications/initialized",
  "notifications/cancelled",
]);

const TOOL_NAMES: ReadonlySet<string> = new Set(TOOLS.map((tool) => tool.name));
const PROMPT_NAMES: ReadonlySet<string> = new Set([PLAN_PAGE_PROMPT.name, AUDIT_PAGE_PROMPT.name]);

const KINDS: ReadonlySet<string> = new Set(["component", "concept", "all"]);
const LANGUAGES: ReadonlySet<string> = new Set(["ko", "en"]);

function known(value: unknown, list: ReadonlySet<string>): string {
  return typeof value === "string" && list.has(value) ? value : OTHER;
}

/** A search argument as search_patterns reads it: trimmed, with its default when absent. */
function searchArgument(value: unknown, absent: string, list: ReadonlySet<string>): string {
  if (value === undefined) return absent;
  return known(typeof value === "string" ? value.trim() : value, list);
}

function resultBucket(count: number): UsageEvent["results"] {
  if (count === 0) return "0";
  return count <= 3 ? "1-3" : "4+";
}

const META_VERSION = "io.modelcontextprotocol/protocolVersion";

/** The version a request speaks: its header, its `_meta`, or what `initialize` asked for. */
function requestVersion(message: Readonly<Record<string, unknown>>, headers: Headers): unknown {
  const header = headers.get("MCP-Protocol-Version");
  if (header !== null) return header;
  const params = message["params"];
  if (!isRecord(params)) return undefined;
  const meta = params["_meta"];
  if (isRecord(meta) && META_VERSION in meta) return meta[META_VERSION];
  return message["method"] === "initialize" ? params["protocolVersion"] : undefined;
}

/** The text of a tool result, as both protocol eras put it. */
function toolText(result: Readonly<Record<string, unknown>>): string | undefined {
  const content = result["content"];
  if (!Array.isArray(content)) return undefined;
  const first: unknown = content[0];
  return isRecord(first) && typeof first["text"] === "string" ? first["text"] : undefined;
}

function searchResultCount(result: Readonly<Record<string, unknown>>): number | undefined {
  const text = toolText(result);
  if (text === undefined) return undefined;
  try {
    const parsed: unknown = JSON.parse(text);
    return isRecord(parsed) && Array.isArray(parsed["results"])
      ? parsed["results"].length
      : undefined;
  } catch {
    return undefined;
  }
}

/** A request whose body could not be read as one JSON-RPC message. */
export function invalidRequestUsage(status: number): UsageEvent {
  return {
    generation: "invalid",
    protocolVersion: OTHER,
    method: OTHER,
    name: "",
    outcome: "rpc_error",
    status,
    results: "",
    kind: "",
    language: "",
  };
}

/** Reduces a request and its answer to a usage event. */
export function describeUsage(
  message: Readonly<Record<string, unknown>>,
  headers: Headers,
  modern: boolean,
  status: number,
  body: unknown,
): UsageEvent {
  const method = known(message["method"], METHODS);
  const params = isRecord(message["params"]) ? message["params"] : {};
  const args = isRecord(params["arguments"]) ? params["arguments"] : {};
  const name =
    method === "tools/call"
      ? known(params["name"], TOOL_NAMES)
      : method === "prompts/get"
        ? known(params["name"], PROMPT_NAMES)
        : "";
  const result = isRecord(body) && isRecord(body["result"]) ? body["result"] : undefined;
  const outcome: UsageEvent["outcome"] =
    body === undefined
      ? "notification"
      : result === undefined
        ? "rpc_error"
        : result["isError"] === true
          ? "tool_error"
          : "ok";
  const search = name === "search_patterns" && outcome === "ok" && result !== undefined;
  const count = search ? searchResultCount(result) : undefined;
  return {
    generation: modern ? "modern" : "legacy",
    protocolVersion: known(requestVersion(message, headers), VERSIONS),
    method,
    name,
    outcome,
    status,
    results: count === undefined ? "" : resultBucket(count),
    kind: search ? searchArgument(args["kind"], "component", KINDS) : "",
    language: search ? searchArgument(args["language"], "ko", LANGUAGES) : "",
  };
}

/** Workers Analytics Engine's dataset binding, as far as this server uses it. */
export interface AnalyticsDataset {
  writeDataPoint(point: {
    readonly blobs?: readonly string[];
    readonly doubles?: readonly number[];
    readonly indexes?: readonly string[];
  }): void;
}

/**
 * Writes an event as one Analytics Engine data point. Blob and double positions are the
 * columns the queries in docs/mcp-usage.md read; append new fields, never reorder.
 */
export function writeUsage(dataset: AnalyticsDataset, event: UsageEvent): void {
  dataset.writeDataPoint({
    blobs: [
      event.generation,
      event.protocolVersion,
      event.method,
      event.name,
      event.outcome,
      event.results,
      event.kind,
      event.language,
    ],
    doubles: [event.status],
    indexes: [event.method],
  });
}

/**
 * The `recordUsage` for a Pages Function: writes after the answer is ready, through
 * `waitUntil`, so a failing or slow dataset can neither delay nor break a response. Without a
 * dataset binding nothing is counted.
 */
export function usageRecorder(
  dataset: AnalyticsDataset | undefined,
  waitUntil: (promise: Promise<unknown>) => void,
): RecordUsage | undefined {
  if (!dataset) return undefined;
  return (event) =>
    waitUntil(
      Promise.resolve()
        .then(() => writeUsage(dataset, event))
        .catch((error: unknown) => console.error("MCP usage write failed", error)),
    );
}
