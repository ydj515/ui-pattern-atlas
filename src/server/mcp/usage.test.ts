import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildMcpCatalog } from "@/server/mcp/buildCatalog";
import type { McpCatalog } from "@/server/mcp/catalogSchema";
import { handleMcpRequest, type McpBackend } from "@/server/mcp/handleMcpRequest";
import {
  usageRecorder,
  writeUsage,
  type AnalyticsDataset,
  type UsageEvent,
} from "@/server/mcp/usage";

const ORIGIN = "https://atlas.example";
const MODERN = "2026-07-28";
const META = {
  "io.modelcontextprotocol/protocolVersion": MODERN,
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": { name: "secret-client", version: "9" },
};

let catalog: McpCatalog;

beforeAll(async () => {
  catalog = await buildMcpCatalog();
});

function backendWith(recordUsage: McpBackend["recordUsage"]): McpBackend {
  return {
    loadCatalog: async () => catalog,
    loadSources: async () => null,
    ...(recordUsage ? { recordUsage } : {}),
  };
}

function modern(method: string, params: Record<string, unknown> = {}) {
  const name: Record<string, string> =
    typeof params["name"] === "string" ? { "Mcp-Name": params["name"] } : {};
  return new Request(`${ORIGIN}/mcp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "MCP-Protocol-Version": MODERN,
      "Mcp-Method": method,
      "User-Agent": "SecretAgent/1.0 (private build)",
      "CF-Connecting-IP": "203.0.113.7",
      ...name,
    },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params: { ...params, _meta: META } }),
  });
}

function legacy(body: unknown) {
  return new Request(`${ORIGIN}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "MCP-Protocol-Version": "2025-06-18" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

async function recorded(request: Request): Promise<UsageEvent[]> {
  const events: UsageEvent[] = [];
  await handleMcpRequest(
    request,
    backendWith((event) => events.push(event)),
  );
  return events;
}

const search = (args: Record<string, unknown>) =>
  modern("tools/call", { name: "search_patterns", arguments: args });

describe("MCP usage counting", () => {
  it("counts the protocol era, version, method and tool name", async () => {
    expect(await recorded(modern("tools/list"))).toEqual([
      {
        generation: "modern",
        protocolVersion: MODERN,
        method: "tools/list",
        name: "",
        outcome: "ok",
        status: 200,
        results: "",
        kind: "",
        language: "",
      },
    ]);
    const [initialize] = await recorded(
      legacy({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2025-06-18" },
      }),
    );
    expect(initialize).toMatchObject({
      generation: "legacy",
      protocolVersion: "2025-06-18",
      method: "initialize",
    });
    const [fromBody] = await recorded(
      new Request(`${ORIGIN}/mcp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: { protocolVersion: "2025-03-26", _meta: {} },
        }),
      }),
    );
    // A _meta without a version must not hide the version initialize asked for.
    expect(fromBody).toMatchObject({ generation: "legacy", protocolVersion: "2025-03-26" });
    const [ignoredCall] = await recorded(
      legacy({ jsonrpc: "2.0", method: "tools/call", params: { name: "get_pattern" } }),
    );
    expect(ignoredCall).toMatchObject({
      name: "get_pattern",
      outcome: "notification",
      status: 202,
    });
    const [notification] = await recorded(
      legacy({ jsonrpc: "2.0", method: "notifications/initialized" }),
    );
    expect(notification).toMatchObject({
      method: "notifications/initialized",
      outcome: "notification",
      status: 202,
    });
    const [prompt] = await recorded(modern("prompts/get", { name: "audit_page" }));
    expect(prompt).toMatchObject({ method: "prompts/get", name: "audit_page", outcome: "ok" });
  });

  it("buckets search results with the kind and language asked for", async () => {
    const [none] = await recorded(search({ query: "qwzx" }));
    expect(none).toMatchObject({ results: "0", kind: "component", language: "ko" });
    const [few] = await recorded(search({ query: "toast", limit: 2, language: "en" }));
    expect(few).toMatchObject({ results: "1-3", language: "en" });
    const [many] = await recorded(search({ query: "toast", kind: "all" }));
    expect(many).toMatchObject({ results: "4+", kind: "all" });
    // search_patterns trims its arguments, so the stored values must match what it searched.
    const [padded] = await recorded(
      search({ query: "toast", kind: " concept ", language: " en " }),
    );
    expect(padded).toMatchObject({ kind: "concept", language: "en" });
    const [other] = await recorded(modern("tools/call", { name: "get_pattern", arguments: {} }));
    expect(other).toMatchObject({ name: "get_pattern", outcome: "tool_error", results: "" });
  });

  it("stores no argument values, client details, IP or User-Agent", async () => {
    const secrets: [string, string, string] = [
      "비밀 사내 화면 https://intranet.example/orders",
      "secret-slug-123",
      "brand-secret-goal",
    ];
    const events = [
      ...(await recorded(search({ query: secrets[0], kind: "SECRET_KIND", language: "xx" }))),
      ...(await recorded(
        modern("tools/call", {
          name: "audit_page",
          arguments: { page: secrets[0], goal: secrets[2] },
        }),
      )),
      ...(await recorded(
        modern("tools/call", { name: "get_pattern", arguments: { slug: secrets[1] } }),
      )),
      ...(await recorded(
        modern("tools/call", {
          name: "recommend_patterns",
          arguments: { problem: secrets[0], context: secrets[2], constraints: secrets[1] },
        }),
      )),
      ...(await recorded(modern("tools/call", { name: secrets[1], arguments: {} }))),
      ...(await recorded(modern(secrets[1]))),
    ];
    const stored = JSON.stringify(events);
    for (const value of [...secrets, "SECRET_KIND", "secret-client", "SecretAgent", "203.0.113.7"])
      expect(stored).not.toContain(value);
    // An unknown tool or method name is counted as "other", never as typed.
    expect(events.at(-2)).toMatchObject({ name: "other", outcome: "rpc_error" });
    expect(events.at(-1)).toMatchObject({ method: "other" });
  });

  it("counts unreadable bodies without their content", async () => {
    const [badJson] = await recorded(legacy("{ secret"));
    expect(badJson).toMatchObject({ generation: "invalid", method: "other", status: 400 });
    expect(JSON.stringify(badJson)).not.toContain("secret");
  });

  it("answers normally when counting throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const failing = backendWith(() => {
      throw new Error("dataset unavailable");
    });
    const response = await handleMcpRequest(search({ query: "toast" }), failing);
    const plain = await handleMcpRequest(search({ query: "toast" }), backendWith(undefined));
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual(await plain.json());
    expect(JSON.parse(body.result.content[0].text).results.length).toBeGreaterThan(0);
    const bad = await handleMcpRequest(legacy("{"), failing);
    expect(bad.status).toBe(400);
  });

  it("writes an event as one Analytics Engine data point in a fixed column order", () => {
    const points: unknown[] = [];
    const dataset: AnalyticsDataset = { writeDataPoint: (point) => points.push(point) };
    writeUsage(dataset, {
      generation: "legacy",
      protocolVersion: "2025-06-18",
      method: "tools/call",
      name: "search_patterns",
      outcome: "ok",
      status: 200,
      results: "0",
      kind: "all",
      language: "en",
    });
    expect(points).toEqual([
      {
        blobs: ["legacy", "2025-06-18", "tools/call", "search_patterns", "ok", "0", "all", "en"],
        doubles: [200],
        indexes: ["tools/call"],
      },
    ]);
  });

  it("writes outside the response, and keeps answering when the dataset throws", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(usageRecorder(undefined, () => {})).toBeUndefined();
    const pending: Promise<unknown>[] = [];
    const recordUsage = usageRecorder(
      {
        writeDataPoint: () => {
          throw new Error("Analytics Engine unavailable");
        },
      },
      (promise) => pending.push(promise),
    );
    const response = await handleMcpRequest(search({ query: "toast" }), backendWith(recordUsage));
    expect(response.status).toBe(200);
    expect(pending).toHaveLength(1);
    await expect(Promise.all(pending)).resolves.toBeDefined();
    expect(console.error).toHaveBeenCalledWith("MCP usage write failed", expect.any(Error));
  });
});
