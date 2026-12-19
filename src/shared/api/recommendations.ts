/**
 * The site's problem finder asks the server for the same answer MCP `recommend_patterns` gives.
 * `functions/api/recommend.ts` serves it in production and `vite.config.ts` during development;
 * both run `src/server/mcp/recommendApi.ts`. These types are what `recommend_patterns` returns,
 * so the page and the tool cannot drift apart.
 */

export const RECOMMEND_API_PATH = "/api/recommend";

/** Longer problems are refused, as by the MCP tool. */
export const MAX_PROBLEM_LENGTH = 500;

export interface RecommendRequest {
  readonly problem: string;
  readonly language: "ko" | "en";
  readonly limit?: number;
}

export interface RecommendedAlternative {
  readonly name: string;
  readonly reason: string;
  readonly slug?: string;
  readonly url?: string;
  /** Present and false when the alternative is not a pattern in the catalog. */
  readonly inCatalog?: false;
}

export interface RecommendedPattern {
  readonly slug: string;
  readonly name: string;
  readonly kind: "component" | "concept";
  readonly topic: string;
  readonly summary: string;
  readonly url: string;
  /** Whether the pattern has implementation files to copy. */
  readonly copyReady: boolean;
  /** The words of the problem that found it, as typed. */
  readonly matched: readonly string[];
  readonly whenToUse: readonly string[];
  readonly whenNotToUse: readonly string[];
  readonly alternatives: readonly RecommendedAlternative[];
}

export interface RecommendedGuideRule {
  /** The conditions, as the guide page names them; "any other case" for the last rule. */
  readonly when: readonly string[];
  readonly choose: string;
  readonly reason: string;
}

export interface RecommendedGuide {
  readonly slug: string;
  readonly title: string;
  readonly situation: string;
  readonly rules: readonly RecommendedGuideRule[];
  readonly patterns: readonly string[];
  readonly url: string;
}

export interface RecommendedComparison {
  readonly slug: string;
  readonly title: string;
  readonly patterns: readonly string[];
  readonly decide: { readonly question: string; readonly first: string; readonly second: string };
  readonly url: string;
}

export interface RecommendResult {
  readonly problem: string;
  readonly context?: string;
  readonly constraints?: string;
  readonly candidates: readonly RecommendedPattern[];
  /** Instructions for an assistant when nothing matched; the site shows its own copy. */
  readonly note?: string;
  readonly guides?: readonly RecommendedGuide[];
  readonly comparisons?: readonly RecommendedComparison[];
  /** Questions that decide between the candidates, from comparisons and guide conditions. */
  readonly questions?: readonly string[];
  /** How an assistant should choose; the site shows its own explanation. */
  readonly rules: readonly string[];
  /** Present when no word named a pattern, an alias or a product area: the results are loose. */
  readonly hint?: string;
}
