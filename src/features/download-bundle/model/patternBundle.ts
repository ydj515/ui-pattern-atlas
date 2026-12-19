import {
  patternHeadword,
  type Pattern,
  type PatternSource,
} from "@/entities/pattern/model/pattern";
import type { Locale } from "@/shared/i18n/locale";
import { createZip, type ZipEntry } from "@/shared/lib/zip";

export interface PatternBundle {
  /** `<slug>.zip`. */
  readonly fileName: string;
  /** The files inside, each under the `<slug>/` folder. */
  readonly entries: readonly ZipEntry[];
}

interface BundleFile {
  readonly fileName: string;
  readonly role: string;
}

function fileList(files: readonly BundleFile[]): string {
  return files.map((file) => `- \`${file.fileName}\` (${file.role})`).join("\n");
}

/**
 * The README that travels with the files: what they are, what they need and how to use them.
 * `pageUrl` is the pattern's page in the language the files were downloaded from.
 */
export function bundleReadme(
  pattern: Pick<Pattern, "slug" | "name" | "nameKo" | "summary">,
  files: readonly BundleFile[],
  locale: Locale,
  pageUrl: string,
): string {
  const name = patternHeadword(pattern, locale);
  const usage = files.find((file) => file.role === "Usage") ?? files.at(-1);
  const usageName = usage?.fileName.replace(/\.[^.]+$/, "") ?? "";
  if (locale === "en") {
    return `# ${name}

${pattern.summary}

From UI Pattern Atlas: ${pageUrl}

## Files

${fileList(files)}

## Requirements

- React 19 and TypeScript
- Tailwind CSS v4 (the classes use the default palette; no plugins or config)
- No other UI library

## Use

1. Copy the \`${pattern.slug}\` folder into your project, for example \`src/components/${pattern.slug}\`.
   The files import each other with \`./\`, so keep them together.
2. Make sure Tailwind scans the folder. Tailwind v4 finds sources automatically; if the folder is
   outside its sources, add \`@source "./components/${pattern.slug}";\` next to \`@import "tailwindcss";\`.
3. Render the example to see it working, then adapt the copy and data:

   \`\`\`tsx
   import { ${usageName} } from "./components/${pattern.slug}/${usageName}";
   \`\`\`

The example's copy is in Korean, as on the site.
`;
  }
  return `# ${name}

${pattern.summary}

출처 UI Pattern Atlas: ${pageUrl}

## 파일

${fileList(files)}

## 필요한 환경

- React 19와 TypeScript
- Tailwind CSS v4 (기본 팔레트 클래스만 쓰고 플러그인이나 설정은 필요 없어요)
- 다른 UI 라이브러리 없음

## 사용 방법

1. \`${pattern.slug}\` 폴더를 프로젝트에 복사하세요. 예: \`src/components/${pattern.slug}\`.
   파일끼리 \`./\` 경로로 불러오니 함께 두세요.
2. Tailwind가 이 폴더를 읽는지 확인하세요. Tailwind v4는 소스를 자동으로 찾지만, 폴더가 그 범위 밖에
   있다면 \`@import "tailwindcss";\` 옆에 \`@source "./components/${pattern.slug}";\`를 추가하세요.
3. 예제를 화면에 띄워 동작을 확인한 다음 문구와 데이터를 바꿔 쓰세요.

   \`\`\`tsx
   import { ${usageName} } from "./components/${pattern.slug}/${usageName}";
   \`\`\`
`;
}

/**
 * Loads every implementation file (already rewritten to same-folder imports) and adds a README.
 * Rejects if any file fails to load, so a bundle is never missing a file.
 */
export async function buildPatternBundle(
  pattern: Pick<Pattern, "slug" | "name" | "nameKo" | "summary">,
  sources: readonly PatternSource[],
  locale: Locale,
  pageUrl: string,
): Promise<PatternBundle> {
  const codes = await Promise.all(sources.map(async (source) => (await source.load()).default));
  const entries: ZipEntry[] = sources.map((source, index) => ({
    path: `${pattern.slug}/${source.fileName}`,
    content: codes[index] ?? "",
  }));
  entries.push({
    path: `${pattern.slug}/README.md`,
    content: bundleReadme(pattern, sources, locale, pageUrl),
  });
  return { fileName: `${pattern.slug}.zip`, entries };
}

/** The bundle as a ZIP file, ready to hand to the browser. */
export function bundleBlob(bundle: PatternBundle): Blob {
  return new Blob([createZip(bundle.entries)], { type: "application/zip" });
}
