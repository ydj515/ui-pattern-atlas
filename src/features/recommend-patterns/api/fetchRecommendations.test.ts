import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchRecommendations,
  RecommendError,
} from "@/features/recommend-patterns/api/fetchRecommendations";

afterEach(() => {
  vi.unstubAllGlobals();
});

function respond(body: unknown, status = 200) {
  const fetch = vi.fn().mockResolvedValue(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

describe("fetchRecommendations", () => {
  it("posts the problem as JSON, never in the address", async () => {
    const fetch = respond({ problem: "toast", candidates: [], rules: [] });
    await fetchRecommendations({ problem: "toast", language: "en", limit: 6 });
    expect(fetch).toHaveBeenCalledWith(
      "/api/recommend",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ problem: "toast", language: "en", limit: 6 }),
      }),
    );
  });

  it("reports the server's error with its status", async () => {
    respond({ error: '"problem" is required.' }, 400);
    const error = await fetchRecommendations({ problem: "", language: "ko" }).catch(
      (caught: unknown) => caught,
    );
    expect(error).toBeInstanceOf(RecommendError);
    expect(error).toMatchObject({ status: 400, message: '"problem" is required.' });
  });

  it("refuses an answer without candidates", async () => {
    respond({ unexpected: true });
    await expect(fetchRecommendations({ problem: "toast", language: "ko" })).rejects.toThrow(
      "unexpected answer",
    );
  });

  it("passes an abort through unchanged", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("The operation was aborted.", "AbortError")),
    );
    await expect(fetchRecommendations({ problem: "toast", language: "ko" })).rejects.toMatchObject({
      name: "AbortError",
    });
  });
});
