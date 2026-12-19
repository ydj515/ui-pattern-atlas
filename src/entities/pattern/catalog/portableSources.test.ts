import { expect, it } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { compileInIsolation } from "@/test/compileInIsolation";

// Type-checking every component with its usage takes several seconds in one program.
const TIMEOUT = 120_000;

it(
  "offers component sources that compile on their own once copied into one folder",
  async () => {
    const folders = await Promise.all(
      PATTERNS.flatMap((pattern) => (pattern.kind === "concept" ? [] : [pattern])).map(
        async (pattern) => ({
          slug: pattern.slug,
          files: await Promise.all(
            pattern.sources.map(async (source) => ({
              fileName: source.fileName,
              code: (await source.load()).default,
            })),
          ),
        }),
      ),
    );

    expect(folders.length).toBeGreaterThan(0);
    expect(compileInIsolation(folders)).toEqual([]);
  },
  TIMEOUT,
);
