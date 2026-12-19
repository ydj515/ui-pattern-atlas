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

function scriptKind(fileName: string): ts.ScriptKind {
  return fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
}

/**
 * Imports, and triple-slash references to files or types, that are neither React nor another
 * file in the same folder. A `/// <reference types="node" />` would let a file use Node globals
 * the consumer does not have.
 */
function foreignImports(folder: IsolatedFolder, file: IsolatedFile): string[] {
  const siblings = new Set(folder.files.map((sibling) => `./${stem(sibling.fileName)}`));
  const info = ts.preProcessFile(file.code, true, true);
  const foreign = [
    ...info.importedFiles,
    ...info.referencedFiles.map((reference) => ({
      ...reference,
      fileName: reference.fileName.startsWith(".") ? reference.fileName : `./${reference.fileName}`,
    })),
    ...info.typeReferenceDirectives,
  ].filter(({ fileName }) => !ALLOWED_PACKAGE.test(fileName) && !siblings.has(stem(fileName)));
  if (foreign.length === 0) return [];
  const source = ts.createSourceFile(
    file.fileName,
    file.code,
    ts.ScriptTarget.Latest,
    false,
    scriptKind(file.fileName),
  );
  return foreign.map(
    ({ fileName, pos }) =>
      `${folder.slug}/${file.fileName}:${position(source, pos)} imports "${fileName}", which is not offered with it`,
  );
}

/**
 * Type-checks each folder on its own, in its own program, the way the files work once copied out
 * of Atlas: a `declare global` in one folder must not satisfy another. Returns one line per
 * problem as `slug/File.tsx:line:column message`. Empty means every folder compiles.
 */
export function compileInIsolation(folders: readonly IsolatedFolder[]): string[] {
  const virtualFiles = new Map<string, IsolatedFile>();
  for (const folder of folders) {
    for (const file of folder.files) {
      virtualFiles.set(join(VIRTUAL_ROOT, folder.slug, file.fileName), file);
    }
  }
  const virtualFolders = new Set([...virtualFiles.keys()].map((path) => dirname(path)));

  const host = ts.createCompilerHost(CONSUMER_OPTIONS);
  const { fileExists, readFile, directoryExists, getSourceFile } = host;
  // React's types and the lib files are parsed once and shared by every folder's program.
  const sharedFiles = new Map<string, ts.SourceFile | undefined>();
  host.fileExists = (path) => virtualFiles.has(path) || fileExists.call(host, path);
  host.readFile = (path) => virtualFiles.get(path)?.code ?? readFile.call(host, path);
  host.directoryExists = (path) =>
    virtualFolders.has(path) || (directoryExists?.call(host, path) ?? false);
  host.getSourceFile = (path, languageVersion, onError, shouldCreate) => {
    const virtual = virtualFiles.get(path);
    if (virtual) {
      return ts.createSourceFile(path, virtual.code, languageVersion, true, scriptKind(path));
    }
    if (!sharedFiles.has(path)) {
      sharedFiles.set(path, getSourceFile.call(host, path, languageVersion, onError, shouldCreate));
    }
    return sharedFiles.get(path);
  };

  const problems: string[] = [];
  let previous: ts.Program | undefined;
  for (const folder of folders) {
    problems.push(...folder.files.flatMap((file) => foreignImports(folder, file)));
    const roots = folder.files.map((file) => join(VIRTUAL_ROOT, folder.slug, file.fileName));
    const program = ts.createProgram(roots, CONSUMER_OPTIONS, host, previous);
    previous = program;
    for (const diagnostic of ts.getPreEmitDiagnostics(program)) {
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n");
      const where = diagnostic.file
        ? `${posix.relative(VIRTUAL_ROOT.replaceAll("\\", "/"), diagnostic.file.fileName.replaceAll("\\", "/"))}:${position(diagnostic.file, diagnostic.start ?? 0)}`
        : "(no file)";
      problems.push(`${where} TS${diagnostic.code}: ${message}`);
    }
  }
  return problems;
}
