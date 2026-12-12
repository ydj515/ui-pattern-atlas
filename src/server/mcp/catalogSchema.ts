/**
 * Shape of the catalog snapshot the build writes to `dist/mcp/` for the MCP endpoint. The
 * endpoint reads these files instead of the app bundle, so this file must not import app code.
 */

export const MCP_CATALOG_PATH = "/mcp/catalog.json";

/** Where a pattern's source files are published, e.g. `/mcp/sources/toast.json`. */
export function mcpSourcePath(slug: string): string {
  return `/mcp/sources/${slug}.json`;
}

export type CatalogLanguage = "ko" | "en";

export interface Bilingual {
  readonly ko: string;
  readonly en: string;
}

export interface CatalogGuide {
  readonly origin?: string;
  readonly whenToUse: readonly string[];
  readonly whenNotToUse: readonly string[];
  readonly alternatives: readonly {
    readonly name: string;
    readonly slug?: string;
    readonly reason: string;
  }[];
  readonly accessibility: readonly string[];
}

export interface CatalogPattern {
  readonly slug: string;
  readonly kind: "component" | "concept";
  /** Site path without the language prefix, e.g. `/patterns/toast`. */
  readonly path: string;
  readonly name: Bilingual;
  /** Topic id; see `CatalogTopic.id`. */
  readonly topic: string;
  /** Search terms in both languages, including the site search's everyday words. */
  readonly aliases: readonly string[];
  /**
   * Product areas the pattern belongs to ("어드민", "e-commerce"…), as in the site search:
   * `primary` where it is a core pattern of the area, `secondary` where it supports it.
   */
  readonly domains: { readonly primary: readonly string[]; readonly secondary: readonly string[] };
  readonly tags: readonly string[];
  readonly summary: Bilingual;
  readonly description: Bilingual;
  readonly guide: { readonly ko: CatalogGuide; readonly en: CatalogGuide };
  /** Files published at `mcpSourcePath(slug)`. */
  readonly sourceFiles: readonly { readonly fileName: string; readonly role: string }[];
}

export interface CatalogTopic {
  readonly id: string;
  /** Catalog section the topic is listed under, e.g. `components` or `situations`. */
  readonly section: string | null;
  readonly name: Bilingual;
  readonly description: Bilingual;
  /** Slugs of the topic's published patterns, in catalog order. */
  readonly patterns: readonly string[];
}

/** One side of a comparison, in the pair's order; `slug` when the pattern is in the catalog. */
export interface CatalogComparisonSide {
  readonly name: Bilingual;
  readonly slug?: string;
}

/**
 * What the two sides share, how they differ and the question that decides between them, as on
 * the comparison page. `first` and `second` follow the order of the comparison's sides.
 */
export interface CatalogComparisonBreakdown {
  readonly shared: readonly string[];
  readonly differences: readonly {
    readonly label: string;
    readonly first: string;
    readonly second: string;
  }[];
  readonly summary: { readonly question: string; readonly first: string; readonly second: string };
}

/** Two look-alike patterns shown side by side on `/compare/<slug>`. */
export interface CatalogComparison {
  readonly slug: string;
  readonly path: string;
  readonly group: Bilingual;
  readonly title: Bilingual;
  readonly description: Bilingual;
  /** Slugs of the compared patterns that are in the catalog. */
  readonly patterns: readonly string[];
  readonly sides: readonly CatalogComparisonSide[];
  readonly breakdown: {
    readonly ko: CatalogComparisonBreakdown;
    readonly en: CatalogComparisonBreakdown;
  };
}

/** A condition a user flow guide varies; `values` is absent for a yes/no condition. */
export interface CatalogFlowCondition {
  readonly id: string;
  readonly label: Bilingual;
  readonly values?: readonly { readonly id: string; readonly label: Bilingual }[];
}

/** Conditions that must all hold, by condition and value id; empty means any other case. */
export type CatalogFlowWhen = readonly { readonly condition: string; readonly value: string }[];

export interface CatalogFlowRule {
  readonly when: CatalogFlowWhen;
  readonly choose: Bilingual;
  readonly reason: Bilingual;
}

/**
 * A user flow guide on `/guides/<slug>`: a situation, the conditions that change the answer, the
 * methods compared and the rules the guide page uses to recommend one, read in order.
 */
export interface CatalogFlowGuide {
  readonly slug: string;
  readonly path: string;
  readonly title: Bilingual;
  readonly entry: Bilingual;
  readonly steps: { readonly ko: readonly string[]; readonly en: readonly string[] };
  readonly conditions: readonly CatalogFlowCondition[];
  readonly methods: readonly {
    readonly name: Bilingual;
    readonly good: Bilingual;
    readonly bad: Bilingual;
  }[];
  readonly rules: readonly CatalogFlowRule[];
  readonly notes: readonly { readonly when: CatalogFlowWhen; readonly text: Bilingual }[];
  /** A second recommendation, such as how to show the results. */
  readonly view?: { readonly label: Bilingual; readonly rules: readonly CatalogFlowRule[] };
  /** Slugs of the patterns the guide links to. */
  readonly related: readonly string[];
}

export interface McpCatalog {
  readonly patterns: readonly CatalogPattern[];
  readonly topics: readonly CatalogTopic[];
  readonly comparisons: readonly CatalogComparison[];
  readonly guides: readonly CatalogFlowGuide[];
}

export interface CatalogSourceFile {
  readonly fileName: string;
  readonly role: string;
  readonly code: string;
}

export interface CatalogSources {
  readonly slug: string;
  readonly files: readonly CatalogSourceFile[];
}

function isRecord(value: unknown): value is Readonly<Record<string, unknown>> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Checks the top-level shape of `catalog.json`. The file is this build's own output, so the
 * check guards against a missing or mis-served file (an HTML fallback page, an old layout),
 * not against hostile data.
 */
export function parseMcpCatalog(value: unknown): McpCatalog {
  if (
    !isRecord(value) ||
    !Array.isArray(value["patterns"]) ||
    !Array.isArray(value["topics"]) ||
    !Array.isArray(value["comparisons"]) ||
    !Array.isArray(value["guides"])
  )
    throw new Error("The MCP catalog snapshot has an unexpected shape.");
  return value as unknown as McpCatalog;
}

export function parseCatalogSources(value: unknown): CatalogSources {
  if (!isRecord(value) || typeof value["slug"] !== "string" || !Array.isArray(value["files"]))
    throw new Error("A pattern source snapshot has an unexpected shape.");
  return value as unknown as CatalogSources;
}
