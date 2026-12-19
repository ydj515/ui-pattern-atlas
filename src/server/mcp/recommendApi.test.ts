import { beforeAll, describe, expect, it, vi } from "vitest";

import { assetCatalogLoader } from "@/server/mcp/assetCatalog";
import { buildMcpCatalog } from "@/server/mcp/buildCatalog";
import type { McpCatalog } from "@/server/mcp/catalogSchema";
import { handleRecommendRequest } from "@/server/mcp/recommendApi";
import { callTool } from "@/server/mcp/tools";
import {
  MAX_PROBLEM_LENGTH,
  RECOMMEND_API_PATH,
  type RecommendResult,
} from "@/shared/api/recommendations";

const SITE = "https://atlas.example";

let catalog: McpCatalog;

beforeAll(async () => {
  catalog = await buildMcpCatalog();
}, 60_000);

function post(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`${SITE}${RECOMMEND_API_PATH}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: SITE, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function send(request: Request): Promise<Response> {
  return handleRecommendRequest(request, { loadCatalog: () => Promise.resolve(catalog) });
}

async function errorOf(response: Response): Promise<string> {
  return ((await response.json()) as { error: string }).error;
}

describe("POST /api/recommend", () => {
  it("answers with what recommend_patterns gives for the same problem", async () => {
    const problem = "회원가입 화면에 입력할 내용이 너무 많아서 중간에 이탈해요";
    const response = await send(post({ problem, language: "ko", limit: 6 }));
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toBe("no-store");

    const body = (await response.json()) as RecommendResult;
    const tool = await callTool(
      "recommend_patterns",
      { problem, language: "ko", limit: 6 },
      { catalog, loadSources: () => Promise.resolve(null), origin: SITE },
    );
    expect(body).toEqual(JSON.parse(tool?.text ?? "null"));
    const slugs = body.candidates.map((candidate) => candidate.slug);
    expect(slugs.slice(0, 3)).toEqual(
      expect.arrayContaining(["multi-step-form", "progressive-disclosure"]),
    );
    const multiStep = body.candidates.find((candidate) => candidate.slug === "multi-step-form");
    expect(multiStep).toMatchObject({
      kind: "component",
      copyReady: true,
      url: `${SITE}/patterns/multi-step-form`,
    });
    expect(multiStep?.whenToUse.length).toBeGreaterThan(0);
    expect(multiStep?.whenNotToUse.length).toBeGreaterThan(0);
    expect(body.candidates.find((candidate) => candidate.kind === "concept")).toBeDefined();
  });

  it("answers in English with English page addresses", async () => {
    const response = await send(
      post({
        problem: "Too many fields on the sign-up form, so people quit halfway",
        language: "en",
      }),
    );
    const body = (await response.json()) as RecommendResult;
    expect(body.candidates[0]?.url).toMatch(new RegExp(`^${SITE}/en/`));
    expect(body.candidates.map((candidate) => candidate.slug)).toContain("multi-step-form");
  });

  it("returns no candidates for a problem nothing matches", async () => {
    const body = (await (
      await send(post({ problem: "zxqv wplk", language: "en" }))
    ).json()) as RecommendResult;
    expect(body.candidates).toEqual([]);
  });

  it("marks loose results when no word names a pattern or a product area", async () => {
    const body = (await (
      await send(post({ problem: "make my website better", language: "en" }))
    ).json()) as RecommendResult;
    expect(body.hint).toBeDefined();
  });

  it("passes only the problem, language and limit to the tool", async () => {
    const body = (await (
      await send(post({ problem: "토스트 알림", context: "secret page", constraints: "x" }))
    ).json()) as RecommendResult;
    expect(body.context).toBeUndefined();
    expect(body.constraints).toBeUndefined();
    expect(body.problem).toBe("토스트 알림");
  });

  it("accepts a request without an Origin header", async () => {
    const request = new Request(`${SITE}${RECOMMEND_API_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problem: "toast" }),
    });
    expect((await send(request)).status).toBe(200);
  });

  it.each([
    ["another site's page", post({ problem: "toast" }, { Origin: "https://evil.example" }), 403],
    ["a body that is not JSON", post("{not json"), 400],
    ["a body that is not an object", post([1, 2]), 400],
    ["a missing problem", post({ language: "ko" }), 400],
    ["a blank problem", post({ problem: "   " }), 400],
    ["a problem over the limit", post({ problem: "가".repeat(MAX_PROBLEM_LENGTH + 1) }), 400],
    ["an unknown language", post({ problem: "toast", language: "fr" }), 400],
    ["a limit that is not a positive integer", post({ problem: "toast", limit: 0 }), 400],
    ["a body over 8 KiB", post({ problem: "toast", padding: "x".repeat(9000) }), 413],
    [
      "a body that is not JSON by type",
      post({ problem: "toast" }, { "Content-Type": "text/plain" }),
      415,
    ],
  ])("refuses %s", async (_name, request, status) => {
    const response = await send(request);
    expect(response.status).toBe(status);
    expect(await errorOf(response)).toEqual(expect.any(String));
  });

  it("stops reading a chunked body as soon as it passes the limit", async () => {
    let pulled = 0;
    let cancelled = false;
    const chunk = new TextEncoder().encode("x".repeat(4096));
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulled += 1;
        controller.enqueue(chunk);
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request(`${SITE}${RECOMMEND_API_PATH}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      duplex: "half",
    } as RequestInit);
    const response = await send(request);
    expect(response.status).toBe(413);
    expect(cancelled).toBe(true);
    expect(pulled).toBeLessThan(5);
  });

  it("refuses a body whose declared length is over the limit without reading it", async () => {
    const request = post({ problem: "toast" }, { "Content-Length": String(64 * 1024) });
    expect((await send(request)).status).toBe(413);
  });

  it("refuses other methods", async () => {
    const response = await send(new Request(`${SITE}${RECOMMEND_API_PATH}?problem=toast`));
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("POST");
  });

  it("says the catalog is unavailable when it cannot load", async () => {
    const response = await handleRecommendRequest(post({ problem: "toast" }), {
      loadCatalog: () => Promise.reject(new Error("offline")),
    });
    expect(response.status).toBe(503);
  });
});

describe("assetCatalogLoader", () => {
  const request = new Request(`${SITE}${RECOMMEND_API_PATH}`);

  it("parses the snapshot once and loads it again after a failure", async () => {
    const fetch = vi
      .fn<(input: URL) => Promise<Response>>()
      .mockResolvedValueOnce(new Response("gone", { status: 404 }))
      .mockResolvedValue(
        new Response(JSON.stringify(catalog), { headers: { "Content-Type": "application/json" } }),
      );
    const load = assetCatalogLoader();

    await expect(load({ fetch }, request)).rejects.toThrow("/mcp/catalog.json");
    const loaded = await load({ fetch }, request);
    expect(loaded.patterns.length).toBe(catalog.patterns.length);
    await load({ fetch }, request);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(fetch.mock.calls[1]?.[0].href).toBe(`${SITE}/mcp/catalog.json`);
  });
});
