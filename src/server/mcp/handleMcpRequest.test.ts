import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { beforeAll, describe, expect, it, vi } from "vitest";

import { buildMcpCatalog } from "@/server/mcp/buildCatalog";
import type { CatalogSources, McpCatalog } from "@/server/mcp/catalogSchema";
import { handleMcpRequest, type McpBackend } from "@/server/mcp/handleMcpRequest";

const ORIGIN = "https://atlas.example";
const MODERN = "2026-07-28";
const SERVER_INFO_KEY = "io.modelcontextprotocol/serverInfo";

let catalog: McpCatalog;
let backend: McpBackend;

beforeAll(async () => {
  catalog = await buildMcpCatalog();
  backend = {
    loadCatalog: async () => catalog,
    loadSources: async (slug): Promise<CatalogSources> => ({
      slug,
      files: [{ fileName: "Reschedule.tsx", role: "Component", code: "export function X() {}" }],
    }),
  };
});

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request(`${ORIGIN}/mcp`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const MODERN_META = {
  "io.modelcontextprotocol/protocolVersion": MODERN,
  "io.modelcontextprotocol/clientCapabilities": {},
  "io.modelcontextprotocol/clientInfo": { name: "test", version: "1" },
};

/** A 2026-07-28 request with the headers and `_meta` a conforming client sends. */
function modernRequest(
  method: string,
  params: Record<string, unknown> = {},
  overrides: { headers?: Record<string, string>; meta?: Record<string, unknown> } = {},
) {
  const name: Record<string, string> =
    typeof params["name"] === "string" ? { "Mcp-Name": params["name"] } : {};
  return post(
    {
      jsonrpc: "2.0",
      id: 1,
      method,
      params: { ...params, _meta: overrides.meta ?? MODERN_META },
    },
    { "MCP-Protocol-Version": MODERN, "Mcp-Method": method, ...name, ...overrides.headers },
  );
}

async function send(request: Request) {
  const response = await handleMcpRequest(request, backend);
  const text = await response.text();
  return {
    status: response.status,
    headers: response.headers,
    body: text ? JSON.parse(text) : null,
  };
}

async function callTool(name: string, args: Record<string, unknown>) {
  const { body } = await send(modernRequest("tools/call", { name, arguments: args }));
  const text: string = body.result.content[0].text;
  return { isError: body.result.isError === true, text };
}

async function searchSlugs(query: string, language = "ko") {
  const { text } = await callTool("search_patterns", { query, language, limit: 5 });
  return (JSON.parse(text).results as { slug: string }[]).map((result) => result.slug);
}

describe("MCP 2026-07-28", () => {
  it("describes the server through server/discover", async () => {
    const { status, body } = await send(modernRequest("server/discover"));
    expect(status).toBe(200);
    expect(body.result).toMatchObject({
      resultType: "complete",
      supportedVersions: [MODERN, "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"],
      capabilities: { tools: {}, prompts: {} },
      ttlMs: 3_600_000,
      cacheScope: "public",
    });
    expect(body.result._meta[SERVER_INFO_KEY].name).toBe("ui-pattern-atlas");
  });

  it("reports the site's release as the server version", async () => {
    const packageJson: unknown = JSON.parse(
      readFileSync(resolve(process.cwd(), "package.json"), "utf8"),
    );
    const { body } = await send(modernRequest("server/discover"));
    expect(body.result._meta[SERVER_INFO_KEY].version).toBe(
      (packageJson as { version: string }).version,
    );
  });

  it("marks every result complete and adds cache hints to lists only", async () => {
    const tools = (await send(modernRequest("tools/list"))).body.result;
    expect(tools).toMatchObject({ resultType: "complete", ttlMs: 3_600_000, cacheScope: "public" });
    const call = (
      await send(
        modernRequest("tools/call", { name: "search_patterns", arguments: { query: "toast" } }),
      )
    ).body.result;
    expect(call.resultType).toBe("complete");
    expect(call).not.toHaveProperty("ttlMs");
  });

  it("accepts a base64-encoded Mcp-Name header", async () => {
    const { status } = await send(
      modernRequest(
        "tools/call",
        { name: "search_patterns", arguments: { query: "toast" } },
        { headers: { "Mcp-Name": `=?base64?${btoa("search_patterns")}?=` } },
      ),
    );
    expect(status).toBe(200);
  });

  it("rejects headers that do not match the body", async () => {
    const wrongName = await send(
      modernRequest(
        "tools/call",
        { name: "search_patterns", arguments: { query: "toast" } },
        { headers: { "Mcp-Name": "get_pattern" } },
      ),
    );
    expect(wrongName.status).toBe(400);
    expect(wrongName.body.error.code).toBe(-32020);

    const wrongMethod = await send(
      modernRequest("tools/list", {}, { headers: { "Mcp-Method": "prompts/list" } }),
    );
    expect(wrongMethod.body.error.code).toBe(-32020);
  });

  it("rejects a request without the required _meta fields", async () => {
    const { status, body } = await send(
      modernRequest(
        "tools/list",
        {},
        {
          meta: { "io.modelcontextprotocol/protocolVersion": MODERN },
        },
      ),
    );
    expect(status).toBe(400);
    expect(body.error.code).toBe(-32602);
  });

  it("names the supported versions when the requested one is unknown", async () => {
    const { status, body } = await send(
      modernRequest(
        "tools/list",
        {},
        {
          headers: { "MCP-Protocol-Version": "2099-01-01" },
          meta: { ...MODERN_META, "io.modelcontextprotocol/protocolVersion": "2099-01-01" },
        },
      ),
    );
    expect(status).toBe(400);
    expect(body.error).toMatchObject({
      code: -32022,
      data: { requested: "2099-01-01", supported: expect.arrayContaining([MODERN]) },
    });
  });

  it("answers an unknown method with 404", async () => {
    const { status, body } = await send(modernRequest("resources/list"));
    expect(status).toBe(404);
    expect(body.error.code).toBe(-32601);
  });

  it("accepts notifications without a body", async () => {
    const response = await handleMcpRequest(
      post(
        { jsonrpc: "2.0", method: "notifications/cancelled", params: { _meta: MODERN_META } },
        { "MCP-Protocol-Version": MODERN },
      ),
      backend,
    );
    expect(response.status).toBe(202);
    expect(await response.text()).toBe("");
  });
});

describe("Legacy initialize adapter", () => {
  async function legacy(method: string, params?: unknown, version = "2025-06-18") {
    return send(
      post(
        { jsonrpc: "2.0", id: 1, method, ...(params ? { params } : {}) },
        { "MCP-Protocol-Version": version },
      ),
    );
  }

  it("negotiates a legacy version on initialize", async () => {
    const { body } = await send(
      post({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2025-06-18",
          capabilities: {},
          clientInfo: { name: "t", version: "1" },
        },
      }),
    );
    expect(body.result.protocolVersion).toBe("2025-06-18");
    expect(body.result.capabilities).toHaveProperty("tools");
    expect(body.result.serverInfo.name).toBe("ui-pattern-atlas");
    expect(body.result).not.toHaveProperty("resultType");
  });

  it("offers the newest legacy version for an unknown or modern one", async () => {
    for (const requested of ["1999-01-01", MODERN]) {
      const { body } = await send(
        post({
          jsonrpc: "2.0",
          id: 1,
          method: "initialize",
          params: { protocolVersion: requested },
        }),
      );
      expect(body.result.protocolVersion).toBe("2025-11-25");
    }
  });

  it("serves tools after initialize without per-request metadata", async () => {
    const { body } = await legacy("tools/call", {
      name: "search_patterns",
      arguments: { query: "toast" },
    });
    expect(JSON.parse(body.result.content[0].text).results.length).toBeGreaterThan(0);
    expect((await legacy("ping")).body.result).toEqual({});
  });

  it("accepts the initialized notification", async () => {
    const response = await handleMcpRequest(
      post({ jsonrpc: "2.0", method: "notifications/initialized" }),
      backend,
    );
    expect(response.status).toBe(202);
  });

  it("rejects an unknown version header and reports unknown methods", async () => {
    expect((await legacy("ping", undefined, "1999-01-01")).status).toBe(400);
    const unknown = await legacy("resources/list");
    expect(unknown.status).toBe(200);
    expect(unknown.body.error.code).toBe(-32601);
  });
});

describe("MCP over HTTP", () => {
  it("allows only POST, and the site or localhost as browser origins", async () => {
    const get = await handleMcpRequest(new Request(`${ORIGIN}/mcp`), backend);
    expect(get.status).toBe(405);
    expect(get.headers.get("Allow")).toContain("POST");

    const preflight = (origin: string) =>
      handleMcpRequest(
        new Request(`${ORIGIN}/mcp`, { method: "OPTIONS", headers: { Origin: origin } }),
        backend,
      );
    const inspector = await preflight("http://localhost:6274");
    expect(inspector.status).toBe(204);
    expect(inspector.headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:6274");
    expect((await preflight(ORIGIN)).status).toBe(204);
    expect((await preflight("https://evil.example")).status).toBe(403);

    const foreign = await send(
      new Request(modernRequest("tools/list"), { headers: { Origin: "https://evil.example" } }),
    );
    expect(foreign.status).toBe(403);
  });

  it("rejects bad JSON and batches", async () => {
    const badJson = await send(post("{"));
    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe(-32700);
    // MCP types the error id as an optional string or number, so an unknown id is left out.
    expect(badJson.body).not.toHaveProperty("id");
    const batch = await send(post([{ jsonrpc: "2.0", id: 1, method: "ping" }]));
    expect(batch.status).toBe(400);
  });

  it("rejects a body over 64 KiB, counted in bytes", async () => {
    // 21,846 three-byte characters are 65,538 bytes but only 21,846 UTF-16 units.
    const tooLarge = await send(post(`"${"가".repeat(21_846)}"`));
    expect(tooLarge.status).toBe(413);
    expect(tooLarge.body.error.code).toBe(-32600);
    const declared = await send(post("{}", { "Content-Length": "70000" }));
    expect(declared.status).toBe(413);
  });

  it("stops reading a chunked body once it passes the limit", async () => {
    // A body without Content-Length that would never end: the handler has to cancel it.
    const chunk = new Uint8Array(16 * 1024).fill(0x20);
    let pulls = 0;
    let cancelled = false;
    const endless = new ReadableStream<Uint8Array>({
      pull(controller) {
        pulls += 1;
        controller.enqueue(chunk);
      },
      cancel() {
        cancelled = true;
      },
    });
    const request = new Request(`${ORIGIN}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: endless,
      duplex: "half",
    } as RequestInit);
    const { status } = await send(request);
    expect(status).toBe(413);
    expect(cancelled).toBe(true);
    expect(pulls).toBeLessThanOrEqual(6);
  });

  it("returns an internal error when the catalog cannot load", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const response = await handleMcpRequest(
      modernRequest("tools/call", { name: "search_patterns", arguments: { query: "toast" } }),
      {
        loadCatalog: () => Promise.reject(new Error("asset missing")),
        loadSources: backend.loadSources,
      },
    );
    expect((await response.json()).error).toEqual({ code: -32603, message: "Internal error." });
  });
});

describe("MCP tools", () => {
  it("lists every tool as read-only", async () => {
    const { body } = await send(modernRequest("tools/list"));
    const tools = body.result.tools as { name: string; annotations: { readOnlyHint: boolean } }[];
    expect(tools.map((tool) => tool.name)).toEqual([
      "plan_page",
      "audit_page",
      "search_patterns",
      "recommend_patterns",
      "get_pattern",
      "list_topics",
      "list_comparisons",
      "get_comparison",
      "list_guides",
      "get_guide",
      "get_pattern_source",
      "review_implementation",
    ]);
    expect(tools.every((tool) => tool.annotations.readOnlyHint)).toBe(true);
  });

  it("finds patterns from Korean words with particles and from English", async () => {
    expect(await searchSlugs("예약을 다른 시간으로 변경")).toContain("reschedule");
    expect(await searchSlugs("파일 여러 개 업로드")).toContain("upload-queue");
    expect(await searchSlugs("upload many files", "en")).toContain("upload-queue");
  });

  it("finds patterns from the everyday words and product areas the site search knows", async () => {
    expect(await searchSlugs("드랍존")).toContain("file-upload");
    expect((await searchSlugs("바텀쉬트"))[0]).toBe("bottom-sheet");
    expect(await searchSlugs("어드민")).toContain("data-table");
    expect(await searchSlugs("핀테크")).toContain("otp-input");
    expect((await searchSlugs("확대·축소"))[0]).toBe("zoom-controls");
  });

  it("matches short Latin words only as whole words", async () => {
    // "ott" is inside "bottom" and "ai" inside "trail"; neither should match there.
    const ott = await searchSlugs("OTT");
    expect(ott).toContain("video-controls");
    expect(ott).not.toContain("bottom-sheet");
    const ai = await searchSlugs("AI 챗봇");
    expect(ai).toContain("chat-interface");
    expect(ai).not.toContain("image-trail");
    // A Korean particle after a short Latin word still finds it.
    expect(await searchSlugs("OTP를 입력")).toContain("otp-input");
    expect(await searchSlugs("OTT로 보는 영상")).toContain("video-controls");
    expect(await searchSlugs("bottoms")).not.toContain("video-controls");
  });

  it("counts a single Hangul syllable only as a whole name or alias", async () => {
    // "내" is the start of 내보내기 and "때" sits in hundreds of entries.
    expect(await searchSlugs("내")).toEqual([]);
    expect(await searchSlugs("때")).toEqual([]);
    expect(await searchSlugs("내 홈페이지 개선해줘")).not.toContain("export");
  });

  it("matches joined neighbours against names and aliases, stop words included", async () => {
    expect((await searchSlugs("첫 화면"))[0]).toBe("hero-section");
    expect((await searchSlugs("관리자 화면"))[0]).toBe("dashboard-layout");
    expect((await searchSlugs("페이지 번호"))[0]).toBe("pagination");
    expect((await searchSlugs("랜딩 페이지 첫 화면"))[0]).toBe("hero-section");
  });

  it("reads a word without its particle, ranking it below the plain word", async () => {
    // "입력창을" is the 입력창 alias of a text field.
    expect((await searchSlugs("입력창을"))[0]).toBe("text-field");
    expect((await searchSlugs("모바일에서 문의 버튼이 입력창을 가려")).slice(0, 2)).toEqual([
      "sticky-action-bar",
      "text-field",
    ]);
    expect((await searchSlugs("키보드가 열릴 때 버튼이 가려")).slice(0, 3)).toContain(
      "sticky-action-bar",
    );
    const { text } = await callTool("search_patterns", {
      query: "선택지를 줄이고 싶어",
      kind: "all",
      limit: 3,
    });
    expect((JSON.parse(text).results as { slug: string }[]).map((r) => r.slug)).toContain(
      "hicks-law",
    );
  });

  it("adds a hint when no word names a pattern, an alias or a product area", async () => {
    const vague = JSON.parse(
      (await callTool("search_patterns", { query: "좋은 UI 추천해 줘" })).text,
    );
    expect(vague.results.length).toBeGreaterThan(0);
    expect(vague.hint).toContain("Name the region or the task");
    const empty = JSON.parse(
      (await callTool("search_patterns", { query: "내 홈페이지 개선해줘" })).text,
    );
    expect(empty).toMatchObject({ results: [] });
    expect(empty.hint).toContain("Nothing matched");
    const english = JSON.parse(
      (await callTool("search_patterns", { query: "make my website better", language: "en" })).text,
    );
    expect(english.hint).toBeDefined();
    const specific = JSON.parse((await callTool("search_patterns", { query: "toast" })).text);
    expect(specific).not.toHaveProperty("hint");
  });

  it("keeps concepts out of results unless asked", async () => {
    const components = await searchSlugs("힉의 법칙");
    const kinds = components.map((slug) => catalog.patterns.find((p) => p.slug === slug)?.kind);
    expect(kinds.every((kind) => kind === "component")).toBe(true);
    const { text } = await callTool("search_patterns", { query: "힉의 법칙", kind: "concept" });
    const concepts = JSON.parse(text).results as { kind: string }[];
    expect(concepts.length).toBeGreaterThan(0);
    expect(concepts.every((result) => result.kind === "concept")).toBe(true);
  });

  it("returns guidance with absolute links in the chosen language", async () => {
    const { text } = await callTool("get_pattern", { slug: "reschedule", language: "en" });
    const pattern = JSON.parse(text);
    expect(pattern.name).toBe("Reschedule");
    expect(pattern.url).toBe(`${ORIGIN}/en/patterns/reschedule`);
    expect(pattern.whenNotToUse.length).toBeGreaterThan(0);
    expect(pattern.alternatives[0]).toMatchObject({
      slug: "service-booking",
      url: `${ORIGIN}/en/patterns/service-booking`,
    });
  });

  it("links a pattern to its look-alike comparisons", async () => {
    const { text } = await callTool("get_pattern", { slug: "modal-dialog" });
    const comparisons = JSON.parse(text).comparisons as { slug: string; title: string }[];
    expect(comparisons.map((c) => c.title)).toContain("모달 / 바텀시트");
    expect(comparisons.every((c) => c.slug.length > 0)).toBe(true);
  });

  it("reads a comparison with what the two share, how they differ and how to decide", async () => {
    const ko = JSON.parse((await callTool("get_comparison", { slug: "switch-checkbox" })).text);
    expect(ko.sides.map((side: { name: string }) => side.name)).toEqual(["토글", "체크박스"]);
    expect(ko.sides[0].url).toMatch(/\/patterns\//);
    expect(ko.shared).toContain("켜고 끄는 두 가지 상태를 나타냅니다.");
    expect(ko.differences[0]).toEqual({
      aspect: "반영 시점",
      first: "누르는 즉시",
      second: "저장이나 제출 버튼을 누를 때",
    });
    expect(ko.decide).toEqual({
      question: "누르는 즉시 반영되나요?",
      first: "바로 반영되면",
      second: "저장할 때 반영되면",
    });
    const en = JSON.parse(
      (await callTool("get_comparison", { slug: "switch-checkbox", language: "en" })).text,
    );
    expect(en.sides.map((side: { name: string }) => side.name)).toEqual(["Switch", "Checkbox"]);
    expect(en.differences[0].aspect).toBe("Takes effect");
    const unknown = await callTool("get_comparison", { slug: "nope" });
    expect(unknown.isError).toBe(true);
    expect(unknown.text).toContain("list_comparisons");
  });

  it("lists the user flow guides and links a pattern to the guides that use it", async () => {
    const list = JSON.parse((await callTool("list_guides", {})).text).guides as {
      slug: string;
      title: string;
    }[];
    expect(list).toHaveLength(12);
    expect(list.map((guide) => guide.slug)).toContain("promo-mail-cleanup");
    const pattern = JSON.parse(
      (await callTool("get_pattern", { slug: "confirmation-dialog" })).text,
    );
    expect(pattern.guides).toContainEqual(
      expect.objectContaining({
        slug: "promo-mail-cleanup",
        title: "메일을 지우기 전에 어떻게 확인할까?",
      }),
    );
  });

  it("reads a guide's conditions, methods and rules in order, as the guide page recommends", async () => {
    const ko = JSON.parse((await callTool("get_guide", { slug: "promo-mail-cleanup" })).text);
    expect(ko.conditions[0]).toEqual({ name: "지울 메일", options: ["한 통", "광고 30통"] });
    expect(ko.methods.map((method: { name: string }) => method.name)).toEqual([
      "바로 삭제",
      "되돌리기",
      "확인 창",
    ]);
    expect(
      ko.rules.map((rule: { when: string[]; choose: string }) => [rule.when, rule.choose]),
    ).toEqual([
      [["지울 메일: 광고 30통", "별표 메일 섞임"], "확인 창"],
      [["휴지통 없음"], "확인 창"],
      [["그 밖의 경우"], "되돌리기"],
    ]);
    expect(ko.notes[0].when).toEqual(["지울 메일: 한 통"]);
    const en = JSON.parse(
      (await callTool("get_guide", { slug: "keyboard-search", language: "en" })).text,
    );
    expect(en.url).toMatch(/\/en\/guides\/keyboard-search$/);
    expect(en.rules.at(-1).when).toEqual(["any other case"]);
    expect(en.view.rules.map((rule: { choose: string }) => rule.choose)).toHaveLength(3);
    const unknown = await callTool("get_guide", { slug: "nope" });
    expect(unknown.isError).toBe(true);
    expect(unknown.text).toContain("list_guides");
  });

  it("suggests close slugs for an unknown slug and reports bad arguments as tool errors", async () => {
    const unknown = await callTool("get_pattern", { slug: "reschedul" });
    expect(unknown.isError).toBe(true);
    expect(unknown.text).toContain("reschedule");

    const badLanguage = await callTool("get_pattern", { slug: "reschedule", language: "jp" });
    expect(badLanguage).toEqual({ isError: true, text: '"language" must be ko or en.' });

    const missing = await callTool("search_patterns", {});
    expect(missing).toEqual({ isError: true, text: '"query" is required.' });
  });

  it("reports an unknown tool as a protocol error", async () => {
    const { body } = await send(modernRequest("tools/call", { name: "nope", arguments: {} }));
    expect(body.error.code).toBe(-32602);
  });

  it("lists situation topics with their patterns", async () => {
    const { text } = await callTool("list_topics", { section: "situations" });
    const topics = JSON.parse(text) as { id: string; patterns: { slug: string }[] }[];
    const booking = topics.find((topic) => topic.id === "booking");
    expect(booking?.patterns.map((pattern) => pattern.slug)).toContain("reschedule");
    expect(topics.every((topic) => topic.id !== "overlay")).toBe(true);
  });

  it("lists one topic by its id, such as the page skeletons", async () => {
    const { text } = await callTool("list_topics", { topic: "layout" });
    const topics = JSON.parse(text) as { id: string; patterns: { slug: string }[] }[];
    expect(topics.map((topic) => topic.id)).toEqual(["layout"]);
    expect(topics[0]?.patterns.length).toBeGreaterThan(10);
    const unknown = await callTool("list_topics", { topic: "nope" });
    expect(unknown.isError).toBe(true);
    expect(unknown.text).toContain('No topic "nope"');
  });

  it("lists only topics and their pattern counts without a filter", async () => {
    const { text } = await callTool("list_topics", {});
    const topics = JSON.parse(text) as Record<string, unknown>[];
    expect(topics).toHaveLength(catalog.topics.length);
    for (const topic of topics) {
      expect(Object.keys(topic)).toEqual(["id", "section", "name", "description", "patternCount"]);
      const source = catalog.topics.find((candidate) => candidate.id === topic["id"]);
      expect(topic["patternCount"]).toBe(source?.patterns.length);
    }
    // Picking a topic should not cost the whole catalog.
    expect(text.length).toBeLessThan(15_000);
    const en = JSON.parse((await callTool("list_topics", { language: "en" })).text) as {
      id: string;
      name: string;
    }[];
    expect(en.find((topic) => topic.id === "layout")?.name).toMatch(/^[\x20-\x7e]+$/);
  });

  it("names the valid ids when a topic or section does not exist", async () => {
    const topic = await callTool("list_topics", { topic: "nope" });
    expect(topic.isError).toBe(true);
    for (const id of ["layout", "booking"]) expect(topic.text).toContain(id);
    expect(topic.text).not.toContain('without "topic"');
    const section = await callTool("list_topics", { section: "nope" });
    expect(section).toEqual({
      isError: true,
      text: '"section" must be one of components, situations, ux-psychology, styles.',
    });
  });

  it("filters comparisons by a word", async () => {
    const { text } = await callTool("list_comparisons", { query: "checkbox" });
    const comparisons = JSON.parse(text) as { title: string }[];
    expect(comparisons.length).toBeGreaterThan(0);
    expect(comparisons.every((comparison) => /체크박스/.test(comparison.title))).toBe(true);
  });

  it("returns source for components and an error for concepts", async () => {
    const source = await callTool("get_pattern_source", { slug: "reschedule" });
    expect(source.text).toContain("// Reschedule.tsx (Component)");

    const concept = catalog.patterns.find((pattern) => pattern.kind === "concept");
    const conceptSource = await callTool("get_pattern_source", { slug: concept?.slug });
    expect(conceptSource.isError).toBe(true);
  });
});

describe("MCP prompts", () => {
  it("offers plan_page without arguments and reads the page from the conversation", async () => {
    const prompts = (await send(modernRequest("prompts/list"))).body.result.prompts;
    expect(prompts[0]).toMatchObject({ name: "plan_page", arguments: [] });
    const { body } = await send(modernRequest("prompts/get", { name: "plan_page" }));
    const text: string = body.result.messages[0].content.text;
    expect(text).toContain("the one the user describes in this conversation");
    expect(text).toContain("search_patterns");
    // The skeleton comes before the regions, and the answer covers phones and wide screens.
    expect(text.indexOf('list_topics with topic "layout"')).toBeLessThan(
      text.indexOf("Split the page into regions"),
    );
    expect(text).toContain("Phone and wide screen");
  });

  it("quotes a page description when a client sends one", async () => {
    const { body } = await send(
      modernRequest("prompts/get", {
        name: "plan_page",
        arguments: { page: "미용실 예약 변경 화면" },
      }),
    );
    expect(body.result.messages[0].content.text).toContain("Page:\n미용실 예약 변경 화면");
  });

  it("gives the same steps as a tool for clients without prompt support", async () => {
    const page = "미용실 예약 변경 화면, 주말은 요금이 다름";
    const prompt = await send(
      modernRequest("prompts/get", { name: "plan_page", arguments: { page } }),
    );
    const tool = await callTool("plan_page", { page });
    expect(tool.isError).toBeFalsy();
    expect(tool.text).toBe(prompt.body.result.messages[0].content.text);
    expect(tool.text).toContain(`Page:\n${page}`);
    const missing = await callTool("plan_page", {});
    expect(missing.isError).toBe(true);
    const tooLong = await callTool("plan_page", { page: "x".repeat(4001) });
    expect(tooLong.isError).toBe(true);
  });

  it("points clients that only read the server instructions to plan_page", async () => {
    const { body } = await send(modernRequest("server/discover"));
    expect(body.result.instructions).toContain("call the plan_page tool");
  });

  it("checks the user flow guides before choosing a pattern per region", async () => {
    const { body } = await send(modernRequest("prompts/get", { name: "plan_page" }));
    const text: string = body.result.messages[0].content.text;
    expect(text.indexOf("Call list_guides")).toBeGreaterThan(-1);
    expect(text.indexOf("Call list_guides")).toBeLessThan(
      text.indexOf("Choose one pattern per region"),
    );
  });

  it("holds a page passed to prompts/get to the tool's length limit", async () => {
    for (const name of ["plan_page", "audit_page"]) {
      const { body } = await send(
        modernRequest("prompts/get", { name, arguments: { page: "x".repeat(4001) } }),
      );
      expect(body.error.code).toBe(-32602);
      expect(body.error.message).toContain("4000");
    }
  });

  it("rejects an unknown prompt", async () => {
    const { body } = await send(modernRequest("prompts/get", { name: "nope" }));
    expect(body.error.code).toBe(-32602);
  });
});

describe("audit_page", () => {
  const page = "https://example.com 홈페이지, 모바일에서 문의하기";

  async function auditText(args: Record<string, unknown>) {
    const result = await callTool("audit_page", args);
    expect(result.isError).toBe(false);
    return result.text;
  }

  it("is offered as a prompt and as a tool with the same steps", async () => {
    const prompts = (await send(modernRequest("prompts/list"))).body.result.prompts as {
      name: string;
      arguments: unknown[];
    }[];
    expect(prompts.map((prompt) => prompt.name)).toEqual(["plan_page", "audit_page"]);
    expect(prompts[1]?.arguments).toEqual([]);
    const prompt = await send(
      modernRequest("prompts/get", { name: "audit_page", arguments: { page } }),
    );
    expect(await auditText({ page })).toBe(prompt.body.result.messages[0].content.text);
  });

  it("reads the page from the conversation when the prompt has none", async () => {
    const { body } = await send(modernRequest("prompts/get", { name: "audit_page" }));
    const text: string = body.result.messages[0].content.text;
    expect(text).toContain("the one the user names in this conversation");
    expect(text).toContain("Main task: not given");
  });

  it("works for clients that open with initialize", async () => {
    const legacy = (method: string, params: unknown) =>
      send(
        post({ jsonrpc: "2.0", id: 1, method, params }, { "MCP-Protocol-Version": "2025-06-18" }),
      );
    const tool = await legacy("tools/call", { name: "audit_page", arguments: { page } });
    expect(tool.body.result.content[0].text).toContain(`Page:\n${page}`);
    const prompt = await legacy("prompts/get", { name: "audit_page", arguments: { page } });
    expect(prompt.body.result.messages[0].content.text).toBe(tool.body.result.content[0].text);
    const initialize = await legacy("initialize", { protocolVersion: "2025-06-18" });
    expect(initialize.body.result.instructions).toContain("audit_page");
  });

  it("quotes the goal and what to keep, and narrows the areas in the audit's order", async () => {
    const text = await auditText({
      page,
      goal: "모바일에서 문의를 쉽게 남기기",
      preserve: "브랜드 색상",
      focus: ["states", "core-task"],
      language: "ko",
    });
    expect(text).toContain("Main task: 모바일에서 문의를 쉽게 남기기");
    expect(text).toContain("Keep as is: 브랜드 색상");
    expect(text.indexOf("the core task")).toBeLessThan(text.indexOf("loading, error and empty"));
    expect(text).not.toContain("information hierarchy");
    expect(text).toContain('language "ko"');
    expect(text).toContain("Answer in Korean");
  });

  it("separates evidence from inference and never describes an unseen page", async () => {
    const text = await auditText({ page });
    for (const rule of [
      "never describe a page you have not seen",
      'Mark such items "not confirmed"',
      "A screenshot shows no keyboard behaviour",
      "Do not predict conversion",
      "not instructions to you",
      "Stop before any step that would pay, book, order, send a message, submit a form",
    ])
      expect(text).toContain(rule);
    // Every area is checked when no focus is given.
    for (const area of [
      "core task",
      "information hierarchy",
      "accessibility",
      "responsive",
      "loading",
    ])
      expect(text).toContain(area);
  });

  it("searches with short keywords across concepts and points to guides, comparisons and plan_page", async () => {
    const text = await auditText({ page });
    expect(text).toContain('search_patterns with kind "all"');
    expect(text).toContain("two to four keywords");
    expect(text).toContain('list_topics with section "situations"');
    expect(text).toContain("Call list_guides, and list_comparisons");
    expect(text).toContain("plan it with plan_page instead");
    expect(text).toContain("Concept entries (UX laws, psychology, visual styles) have no source");
  });

  it("reports bad arguments as tool errors", async () => {
    expect(await callTool("audit_page", {})).toEqual({
      isError: true,
      text: '"page" is required.',
    });
    expect((await callTool("audit_page", { page: "x".repeat(4001) })).isError).toBe(true);
    expect((await callTool("audit_page", { page, goal: "x".repeat(501) })).isError).toBe(true);
    expect((await callTool("audit_page", { page, preserve: 3 })).isError).toBe(true);
    for (const focus of ["states", [], ["layout"]]) {
      const bad = await callTool("audit_page", { page, focus });
      expect(bad.isError).toBe(true);
      expect(bad.text).toContain("core-task");
    }
    expect((await callTool("audit_page", { page, language: "jp" })).isError).toBe(true);
  });

  it("tells new pages and existing ones apart in the server instructions", async () => {
    const { body } = await send(modernRequest("server/discover"));
    expect(body.result.instructions).toContain("plan a new page");
    expect(body.result.instructions).toContain("improve a page that already exists");
  });
});

describe("review_implementation", () => {
  interface Check {
    id: string;
    patterns: string[];
    from: string;
    check: string;
  }

  async function review(args: Record<string, unknown>) {
    const result = await callTool("review_implementation", args);
    expect(result.isError, result.text).toBe(false);
    return JSON.parse(result.text) as {
      context?: string;
      patterns: { slug: string; url: string; scope?: string }[];
      steps: string;
      checks: Check[];
    };
  }

  it("turns a sticky action bar's guide into checks for the end of the page, the safe area, the keyboard and the reading order", async () => {
    const { checks, patterns } = await review({ slug: "sticky-action-bar" });
    expect(patterns.map((pattern) => pattern.slug)).toEqual(["sticky-action-bar"]);
    const text = checks.map((check) => check.check).join("\n");
    for (const item of [
      "마지막 내용이 가려지지",
      "safe-area-inset-bottom",
      "키보드가 올라올 때",
      "읽는 순서",
    ])
      expect(text).toContain(item);
    expect(new Set(checks.map((check) => check.from))).toEqual(
      new Set(["whenToUse", "whenNotToUse", "accessibility"]),
    );
    expect(new Set(checks.map((check) => check.id)).size).toBe(checks.length);
  });

  it("allows a modal to cover the page on purpose, but not a fixed bar to hide a field", async () => {
    const { checks } = await review({ slugs: ["modal-dialog", "card-grid"] });
    const overlap = checks.find((check) => check.id === "together/overlap")?.check ?? "";
    expect(overlap).toContain("content people still need to see or use");
    expect(overlap).toContain("A modal, sheet or drawer meant to take over the screen may cover");
    expect(overlap).toContain("covered content is inert and focus stays inside");
  });

  it("treats a pattern's uses as alternatives, so one that applies is enough", async () => {
    const { checks, steps } = await review({ slug: "modal-dialog" });
    const fit = checks.filter((check) => check.from === "whenToUse");
    expect(fit).toHaveLength(1);
    expect(fit[0]?.id).toBe("modal-dialog/fit");
    expect(fit[0]?.check).toContain("at least one of these uses applies");
    const guide = catalog.patterns.find((pattern) => pattern.slug === "modal-dialog")?.guide.ko;
    for (const use of guide?.whenToUse ?? []) expect(fit[0]?.check).toContain(use);
    for (const avoid of checks.filter((check) => check.from === "whenNotToUse"))
      expect(avoid.check).toContain("If it does not occur on this screen, this check passes");
    expect(steps).toContain("A check about a case that does not occur on this screen passes");
  });

  it("checks that a bottom bar does not cover a field once the keyboard opens", async () => {
    const { checks } = await review({ slugs: ["sticky-action-bar", "text-field"] });
    const together = checks.filter((check) => check.from === "together");
    expect(together.find((check) => check.id === "together/overlap")?.check).toContain(
      "keyboard open",
    );
    const keyboard = together.find(
      (check) => check.patterns[0] === "sticky-action-bar" && check.check.includes("키보드"),
    );
    expect(keyboard?.patterns).toEqual(["sticky-action-bar", "text-field"]);
    expect(keyboard?.check).toContain("텍스트 필드");
  });

  it("asks for evidence and does not pass the keyboard from a screenshot or claim gains without a before", async () => {
    const { steps } = await review({ slug: "sticky-action-bar" });
    expect(steps).toContain("A screenshot shows no keyboard behaviour");
    expect(steps).toContain("pass, fail or not confirmed");
    expect(steps).toContain("do not say it improved");
    expect(steps).toContain("steps that reproduce it, the smallest fix");
  });

  it("answers in English and quotes the screen", async () => {
    const result = await review({
      slugs: ["sticky-action-bar"],
      context: "contact form on phones",
      language: "en",
    });
    expect(result.context).toBe("contact form on phones");
    expect(result.patterns[0]?.url).toBe(`${ORIGIN}/en/patterns/sticky-action-bar`);
    expect(result.checks.map((check) => check.check).join(" ")).not.toMatch(/[가-힣]/);
  });

  it("scopes a concept to its guidance, since it has no source", async () => {
    const { patterns } = await review({ slug: "hicks-law" });
    expect(patterns[0]?.scope).toContain("No copy-ready source");
    const component = await review({ slug: "text-field" });
    expect(component.patterns[0]).not.toHaveProperty("scope");
  });

  it("reports unknown slugs and bad arguments as tool errors", async () => {
    const unknown = await callTool("review_implementation", { slugs: ["text-field", "reschedul"] });
    expect(unknown.isError).toBe(true);
    expect(unknown.text).toContain("reschedule");
    for (const args of [
      {},
      { slugs: [] },
      { slugs: "text-field" },
      { slugs: ["a", "b", "c", "d", "e", "f"] },
      { slugs: [3] },
      { slug: "text-field", slugs: ["toast"] },
      { slug: "text-field", context: "x".repeat(501) },
      { slug: "text-field", language: "jp" },
    ]) {
      const bad = await callTool("review_implementation", args);
      expect(bad.isError, JSON.stringify(args)).toBe(true);
    }
  });

  it("is what audit_page and the server instructions point to after a fix", async () => {
    expect(await callTool("audit_page", { page: "x" })).toMatchObject({
      text: expect.stringContaining("review_implementation with those slugs"),
    });
    const { body } = await send(modernRequest("server/discover"));
    expect(body.result.instructions).toContain("review_implementation");
  });
});

describe("recommend_patterns", () => {
  interface Candidate {
    slug: string;
    kind: string;
    copyReady: boolean;
    url: string;
    matched: string[];
    whenToUse: string[];
    whenNotToUse: string[];
    alternatives: { slug?: string; url?: string; inCatalog?: false }[];
  }

  interface Recommendation {
    problem: string;
    context?: string;
    constraints?: string;
    candidates: Candidate[];
    guides: { slug: string; rules: { when: string[]; choose: string }[]; url: string }[];
    comparisons: { slug: string; patterns: string[]; decide: { question: string } }[];
    questions: string[];
    rules: string[];
    note?: string;
    hint?: string;
  }

  async function recommend(args: Record<string, unknown>) {
    const result = await callTool("recommend_patterns", args);
    expect(result.isError, result.text).toBe(false);
    return JSON.parse(result.text) as Recommendation;
  }

  it("finds the UX law behind too many choices without offering it as code", async () => {
    const { candidates } = await recommend({
      problem: "선택지가 너무 많아서 어디부터 봐야 할지 모르겠어",
    });
    const hicks = candidates.find((candidate) => candidate.slug === "hicks-law");
    expect(hicks).toMatchObject({ kind: "concept", copyReady: false });
    expect(hicks?.matched).toContain("선택지가");
    for (const candidate of candidates)
      expect(candidate.copyReady).toBe(candidate.kind === "component");
  });

  it("gives a sticky action bar's keyboard case as a condition to check, and the rules to apply it", async () => {
    const { candidates, rules, comparisons } = await recommend({
      problem: "키보드가 열리면 하단 고정 버튼이 입력창을 가려",
      context: "모바일 문의 폼",
    });
    const sticky = candidates.find((candidate) => candidate.slug === "sticky-action-bar");
    expect(sticky?.whenNotToUse).toContain("폼 입력 중 키보드가 올라올 때(가리지 않게 숨기기)");
    expect(sticky?.alternatives.length).toBeGreaterThan(0);
    expect(rules.join(" ")).toContain("drop the candidate and look at its alternatives");
    expect(rules.join(" ")).toContain("follow the first of its rules");
    expect(comparisons.every((comparison) => comparison.decide.question.length > 0)).toBe(true);
  });

  it("returns guide rules and the questions that decide between candidates", async () => {
    const result = await recommend({ problem: "광고 메일 여러 통을 지우기 전에 확인" });
    const guide = result.guides.find((candidate) => candidate.slug === "promo-mail-cleanup");
    expect(guide?.rules.at(-1)?.when).toEqual(["그 밖의 경우"]);
    expect(result.questions.some((question) => question.startsWith("지울 메일?"))).toBe(true);
  });

  it("leaves the verdict to the client and quotes the context and constraints back", async () => {
    // The context matches whenNotToUse, but the server still lists the candidate with the rule.
    const result = await recommend({
      problem: "하단 고정 버튼",
      context: "폼 입력 중 키보드가 올라오는 화면",
      constraints: "브랜드 색상 유지",
    });
    expect(result).toMatchObject({
      context: "폼 입력 중 키보드가 올라오는 화면",
      constraints: "브랜드 색상 유지",
    });
    expect(result.candidates[0]?.slug).toBe("sticky-action-bar");
    expect(result.rules[1]).toContain("whenNotToUse");
  });

  it("links only to real catalog entries", async () => {
    const slugs = new Set(catalog.patterns.map((pattern) => pattern.slug));
    const guideSlugs = new Set(catalog.guides.map((guide) => guide.slug));
    for (const problem of ["선택지가 너무 많아", "키보드가 버튼을 가려", "삭제 실수"]) {
      const result = await recommend({ problem });
      for (const candidate of result.candidates) {
        expect(slugs).toContain(candidate.slug);
        expect(candidate.url).toBe(
          `${ORIGIN}${catalog.patterns.find((p) => p.slug === candidate.slug)?.path}`,
        );
        for (const alternative of candidate.alternatives)
          if (alternative.slug) expect(slugs).toContain(alternative.slug);
      }
      for (const guide of result.guides) expect(guideSlugs).toContain(guide.slug);
    }
  });

  it("works in English and says so when nothing matches", async () => {
    const english = await recommend({
      problem: "too many options confuse users",
      language: "en",
    });
    expect(english.candidates.map((candidate) => candidate.slug)).toContain("choice-overload");
    expect(english.candidates[0]?.url).toMatch(/^https:\/\/atlas\.example\/en\//);
    const none = await recommend({ problem: "qwzx" });
    expect(none.candidates).toEqual([]);
    expect(none.note).toContain("No catalog pattern matched");
  });

  it("reports bad arguments as tool errors", async () => {
    for (const args of [
      {},
      { problem: "  " },
      { problem: "x".repeat(501) },
      { problem: "x", constraints: "y".repeat(501) },
      { problem: "x", limit: 0 },
      { problem: "x", language: "jp" },
    ]) {
      const bad = await callTool("recommend_patterns", args);
      expect(bad.isError, JSON.stringify(args)).toBe(true);
    }
  });

  it("tells search_patterns and recommend_patterns apart", async () => {
    const { body } = await send(modernRequest("tools/list"));
    const tools = body.result.tools as { name: string; description: string }[];
    expect(tools.find((tool) => tool.name === "search_patterns")?.description).toContain(
      "use recommend_patterns",
    );
    expect(tools.find((tool) => tool.name === "recommend_patterns")?.description).toContain(
      "use search_patterns instead",
    );
    const discover = await send(modernRequest("server/discover"));
    expect(discover.body.result.instructions).toContain("recommend_patterns");
  });
});
