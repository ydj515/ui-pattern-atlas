import { canonicalUrl } from "@/features/copy-page/model/patternMarkdown";

/** What a user flow guide shows at the moment it is copied, with the page's own headings. */
export interface GuidePage {
  readonly title: string;
  readonly entry: string;
  readonly steps: readonly string[];
  readonly labels: {
    readonly series: string;
    readonly steps: string;
    readonly shown: string;
    readonly recommendation: string;
    readonly tradeoffs: string;
    readonly good: string;
    readonly bad: string;
    readonly related: string;
  };
  readonly conditions?: { readonly legend: string; readonly summary: readonly string[] };
  readonly method?: {
    readonly legend: string;
    readonly options: readonly string[];
    readonly shown: string;
  };
  readonly choice?: {
    readonly choice: string;
    readonly reason: string;
    readonly note?: string;
    readonly also?: { readonly label: string; readonly choice: string; readonly reason: string };
    readonly tradeoffs: readonly { readonly label: string; good: string; bad: string }[];
    /** Related patterns, with paths from the site root such as `/patterns/tabs`. */
    readonly related: readonly { readonly name: string; readonly path: string }[];
  };
}

/** A path from the site root, resolved under the page's language, e.g. `/en/patterns/tabs`. */
function siteUrl(pageUrl: string, path: string): string {
  // Guide pages sit one folder down (`/guides/<slug>`), so `..` is the language root.
  return new URL(`../${path.replace(/^\//, "")}`, canonicalUrl(pageUrl)).toString();
}

/**
 * Renders a user flow guide as Markdown for LLMs: the flow, the conditions set right now, the
 * options and the choice those conditions point to. The live demo has no text form.
 */
export function buildGuideMarkdown(page: GuidePage, pageUrl: string): string {
  const { labels } = page;
  const parts: string[] = [
    `# ${page.title}`,
    `Source: ${canonicalUrl(pageUrl)}`,
    `> ${labels.series} · ${page.entry}`,
    `${labels.steps}: ${page.steps.join(" → ")}`,
  ];
  if (page.conditions) {
    parts.push(
      `## ${page.conditions.legend}`,
      page.conditions.summary.map((line) => `- ${line}`).join("\n"),
    );
  }
  if (page.method) {
    const { shown } = page.method;
    parts.push(
      `## ${page.method.legend}`,
      page.method.options
        .map((option) => (option === shown ? `- ${option} (${labels.shown})` : `- ${option}`))
        .join("\n"),
    );
  }
  if (page.choice) {
    const { choice } = page;
    const lines = [`**${choice.choice}**`, choice.reason];
    if (choice.note) lines.push(choice.note);
    parts.push(`## ${labels.recommendation}`, lines.join("\n\n"));
    if (choice.also) {
      parts.push(`${choice.also.label} **${choice.also.choice}** ${choice.also.reason}`);
    }
    parts.push(`## ${labels.tradeoffs}`);
    for (const item of choice.tradeoffs) {
      parts.push(
        `### ${item.label}`,
        `- ${labels.good}: ${item.good}\n- ${labels.bad}: ${item.bad}`,
      );
    }
    if (choice.related.length > 0) {
      parts.push(
        `## ${labels.related}`,
        choice.related.map((item) => `- [${item.name}](${siteUrl(pageUrl, item.path)})`).join("\n"),
      );
    }
  }
  return `${parts.join("\n\n")}\n`;
}
