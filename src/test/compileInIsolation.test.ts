import { describe, expect, it } from "vitest";

import { compileInIsolation } from "@/test/compileInIsolation";

const COMPONENT = {
  fileName: "Greeting.tsx",
  code: [
    "export function Greeting({ name }: { readonly name: string }) {",
    "  return <p>Hello, {name}</p>;",
    "}",
    "",
  ].join("\n"),
};

function usage(code: string) {
  return { fileName: "GreetingDemo.tsx", code };
}

// The first program loads React's types and the DOM lib, which takes a few seconds.
const TIMEOUT = 60_000;

describe("compileInIsolation", () => {
  it(
    "passes files that import React and each other by ./",
    () => {
      const problems = compileInIsolation([
        {
          slug: "greeting",
          files: [
            COMPONENT,
            usage(
              [
                'import { useState } from "react";',
                'import { Greeting } from "./Greeting";',
                "export function GreetingDemo() {",
                '  const [name] = useState("Atlas");',
                "  return <Greeting name={name} />;",
                "}",
                "",
              ].join("\n"),
            ),
          ],
        },
      ]);
      expect(problems).toEqual([]);
    },
    TIMEOUT,
  );

  it(
    "reports the slug, file, position and error of an Atlas-only import and wrong props",
    () => {
      const problems = compileInIsolation([
        {
          slug: "aliased",
          files: [
            COMPONENT,
            usage(
              [
                'import { Greeting } from "@/shared/ui/patterns/greeting/Greeting";',
                'export function GreetingDemo() { return <Greeting name="Atlas" />; }',
                "",
              ].join("\n"),
            ),
          ],
        },
        {
          slug: "wrong-props",
          files: [
            COMPONENT,
            usage(
              [
                'import { Greeting } from "./Greeting";',
                "export function GreetingDemo() { return <Greeting name={42} />; }",
                "",
              ].join("\n"),
            ),
          ],
        },
      ]);

      expect(problems).toContainEqual(
        'aliased/GreetingDemo.tsx:1:26 imports "@/shared/ui/patterns/greeting/Greeting", which is not offered with it',
      );
      expect(problems).toContainEqual(
        expect.stringMatching(/^aliased\/GreetingDemo\.tsx:1:\d+ TS2307: Cannot find module/),
      );
      expect(problems).toContainEqual(
        expect.stringMatching(/^wrong-props\/GreetingDemo\.tsx:2:\d+ TS2322: Type 'number'/),
      );
    },
    TIMEOUT,
  );

  it(
    "does not let a folder reach another folder or a package other than React",
    () => {
      const problems = compileInIsolation([
        { slug: "greeting", files: [COMPONENT] },
        {
          slug: "neighbour",
          files: [
            usage(
              [
                'import { Link } from "react-router";',
                'import { Greeting } from "../greeting/Greeting";',
                'export function GreetingDemo() { return <Link to="/"><Greeting name="Atlas" /></Link>; }',
                "",
              ].join("\n"),
            ),
          ],
        },
      ]);

      expect(problems).toEqual([
        'neighbour/GreetingDemo.tsx:1:22 imports "react-router", which is not offered with it',
        'neighbour/GreetingDemo.tsx:2:26 imports "../greeting/Greeting", which is not offered with it',
      ]);
    },
    TIMEOUT,
  );

  it(
    "reports triple-slash references to Node types or to files outside the folder",
    () => {
      const problems = compileInIsolation([
        {
          slug: "node-types",
          files: [
            {
              fileName: "Pid.ts",
              code: [
                '/// <reference types="node" />',
                '/// <reference path="../shared/globals.d.ts" />',
                "export const pid = 1;",
                "",
              ].join("\n"),
            },
          ],
        },
      ]);
      expect(problems).toContainEqual(
        'node-types/Pid.ts:1:23 imports "node", which is not offered with it',
      );
      expect(problems).toContainEqual(
        expect.stringMatching(/^node-types\/Pid\.ts:2:\d+ imports "\.\.\/shared\/globals\.d\.ts"/),
      );
    },
    TIMEOUT,
  );

  it(
    "parses a .ts file as TypeScript without JSX",
    () => {
      const problems = compileInIsolation([
        {
          slug: "plain-ts",
          files: [
            {
              fileName: "identity.ts",
              code: "export const identity = <T,>(value: T) => value;\nexport const n = <number>identity(1);\n",
            },
          ],
        },
        {
          slug: "jsx-in-ts",
          files: [{ fileName: "view.ts", code: "export const view = <p>Hi</p>;\n" }],
        },
      ]);
      expect(problems.filter((problem) => problem.startsWith("plain-ts/"))).toEqual([]);
      expect(problems).toContainEqual(expect.stringMatching(/^jsx-in-ts\/view\.ts:1:\d+ TS\d+/));
    },
    TIMEOUT,
  );

  it(
    "does not let one folder's global declaration satisfy another folder",
    () => {
      const problems = compileInIsolation([
        {
          slug: "declares",
          files: [
            {
              fileName: "Atlas.ts",
              code: "declare global {\n  var atlasVersion: string;\n}\nexport const version = globalThis.atlasVersion;\n",
            },
          ],
        },
        {
          slug: "uses",
          files: [{ fileName: "Version.ts", code: "export const version = atlasVersion;\n" }],
        },
      ]);
      expect(problems).toEqual([
        expect.stringMatching(/^uses\/Version\.ts:1:\d+ TS2304: Cannot find name 'atlasVersion'/),
      ]);
    },
    TIMEOUT,
  );
});
