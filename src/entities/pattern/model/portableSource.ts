import type { PatternSource, SourceLoader } from "@/entities/pattern/model/pattern";

/** `import … from "@/…"`, `export … from "@/…"` and `import "@/…"`, in either quote style. */
const ALIASED_SPECIFIER = /(\bfrom\s*|\bimport\s*)(["'])(@\/[^"'\n]+)\2/g;

function stem(fileName: string): string {
  return fileName.replace(/\.[^./]+$/, "");
}

/**
 * Rewrites Atlas-only `@/` imports of a pattern's other files into same-folder imports, so the
 * files people copy work side by side in any project: `@/shared/ui/patterns/tabs/Tabs` becomes
 * `./Tabs` when `Tabs.tsx` is one of the files offered with it. Other imports stay as they are.
 */
export function toPortableSource(code: string, siblingFileNames: readonly string[]): string {
  const siblings = new Set(siblingFileNames.map(stem));
  return code.replace(ALIASED_SPECIFIER, (match, keyword: string, quote: string, specifier) => {
    const name = stem(String(specifier).split("/").pop() ?? "");
    return siblings.has(name) ? `${keyword}${quote}./${name}${quote}` : match;
  });
}

/**
 * The same files with loaders that hand out portable text. The page, the Markdown copy and the
 * MCP server all read sources through these loaders, so they offer the same code.
 */
export function portableSources(sources: readonly PatternSource[]): readonly PatternSource[] {
  const fileNames = sources.map((source) => source.fileName);
  return sources.map((source) => {
    const load: SourceLoader = async () => ({
      default: toPortableSource((await source.load()).default, fileNames),
    });
    return { ...source, load };
  });
}
