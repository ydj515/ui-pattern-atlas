import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";

export interface IsolatedFile {
  readonly fileName: string;
  readonly code: string;
}

/** The files one pattern offers, as someone would paste them into a folder of their project. */
export interface IsolatedFolder {
  readonly slug: string;
  readonly files: readonly IsolatedFile[];
}

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
/**
 * Folders sit under the repository only so `react` and its types resolve from node_modules; they
 * exist in memory and never on disk. Nothing else of Atlas is reachable: no `@/` alias, no `src`.
 */
const VIRTUAL_ROOT = join(REPO_ROOT, ".isolated-sources");

/** What a React 19 + TypeScript project offers: no path aliases, no Node or Vite globals. */
const CONSUMER_OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2023,
  lib: ["lib.es2023.d.ts", "lib.dom.d.ts", "lib.dom.iterable.d.ts"],
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  strict: true,
  noUncheckedIndexedAccess: true,
  noFallthroughCasesInSwitch: true,
  verbatimModuleSyntax: true,
  isolatedModules: true,
  skipLibCheck: true,
  noEmit: true,
  types: [],
};

/** Packages a copied file may import: React itself. Anything else would need a new dependency. */
const ALLOWED_PACKAGE = /^react(-dom)?(\/|$)/;

function stem(fileName: string): string {
  return fileName.replace(/\.[^./]+$/, "");
}

function position(file: ts.SourceFile, offset: number): string {
  const { line, character } = file.getLineAndCharacterOfPosition(offset);
  return `${line + 1}:${character + 1}`;
}

/** Imports that are neither React nor another file in the same folder. */
function foreignImports(folder: IsolatedFolder, file: IsolatedFile): string[] {
  const siblings = new Set(folder.files.map((sibling) => `./${stem(sibling.fileName)}`));
  const foreign = ts
    .preProcessFile(file.code, true, true)
    .importedFiles.filter(
      ({ fileName }) => !ALLOWED_PACKAGE.test(fileName) && !siblings.has(stem(fileName)),
    );
  if (foreign.length === 0) return [];
  const source = ts.createSourceFile(file.fileName, file.code, ts.ScriptTarget.Latest);
  return foreign.map(
    ({ fileName, pos }) =>
      `${folder.slug}/${file.fileName}:${position(source, pos)} imports "${fileName}", which is not offered with it`,
  );
}

/**
 * Type-checks each folder on its own, the way the files work once copied out of Atlas, and
 * returns one line per problem as `slug/File.tsx:line:column message`. Empty means every
 * folder compiles.
 */
export function compileInIsolation(folders: readonly IsolatedFolder[]): string[] {
  const virtualFiles = new Map<string, { folder: IsolatedFolder; file: IsolatedFile }>();
  for (const folder of folders) {
    for (const file of folder.files) {
      virtualFiles.set(join(VIRTUAL_ROOT, folder.slug, file.fileName), { folder, file });
    }
  }
  const virtualFolders = new Set([...virtualFiles.keys()].map((path) => dirname(path)));

  const host = ts.createCompilerHost(CONSUMER_OPTIONS);
  const { fileExists, readFile, directoryExists, getSourceFile } = host;
  host.fileExists = (path) => virtualFiles.has(path) || fileExists.call(host, path);
  host.readFile = (path) => virtualFiles.get(path)?.file.code ?? readFile.call(host, path);
  host.directoryExists = (path) =>
    virtualFolders.has(path) || (directoryExists?.call(host, path) ?? false);
  host.getSourceFile = (path, languageVersion, onError, shouldCreate) => {
    const virtual = virtualFiles.get(path);
    return virtual
      ? ts.createSourceFile(path, virtual.file.code, languageVersion, true, ts.ScriptKind.TSX)
      : getSourceFile.call(host, path, languageVersion, onError, shouldCreate);
  };

  const program = ts.createProgram([...virtualFiles.keys()], CONSUMER_OPTIONS, host);
  const problems = [...virtualFiles.values()].flatMap(({ folder, file }) =>
    foreignImports(folder, file),
  );

  for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
    const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
    const where = diagnostic.file
      ? `${posix.relative(VIRTUAL_ROOT.replaceAll("\\", "/"), diagnostic.file.fileName.replaceAll("\\", "/"))}:${position(diagnostic.file, diagnostic.start ?? 0)}`
      : "(no file)";
    problems.push(`${where} TS${diagnostic.code}: ${message}`);
  }
  return problems;
}
