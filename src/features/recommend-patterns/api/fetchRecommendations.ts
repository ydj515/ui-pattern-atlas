import {
  RECOMMEND_API_PATH,
  type RecommendRequest,
  type RecommendResult,
} from "@/shared/api/recommendations";

/** The server answered with an error, or could not be reached. */
export class RecommendError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "RecommendError";
    this.status = status;
  }
}

function isResult(value: unknown): value is RecommendResult {
  return (
    typeof value === "object" &&
    value !== null &&
    Array.isArray((value as { candidates?: unknown }).candidates)
  );
}

/**
 * Asks the site's server for the candidates MCP `recommend_patterns` gives for a problem. The
 * problem goes in the request body, never the address of the request.
 */
export async function fetchRecommendations(
  request: RecommendRequest,
  signal?: AbortSignal,
): Promise<RecommendResult> {
  let response: Response;
  try {
    response = await fetch(RECOMMEND_API_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(request),
      ...(signal ? { signal } : {}),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new RecommendError("The server could not be reached.");
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      typeof body === "object" && body !== null && "error" in body && typeof body.error === "string"
        ? body.error
        : `The server answered ${response.status}.`;
    throw new RecommendError(message, response.status);
  }
  if (!isResult(body)) throw new RecommendError("The server sent an unexpected answer.");
  return body;
}
