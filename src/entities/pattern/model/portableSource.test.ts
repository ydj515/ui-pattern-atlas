import { describe, expect, it } from "vitest";

import { portableSources, toPortableSource } from "@/entities/pattern/model/portableSource";

const FILES = ["DropdownMenu.tsx", "DropdownMenuDemo.tsx"];

describe("toPortableSource", () => {
  it("imports a file offered with it from the same folder", () => {
    expect(
      toPortableSource(
        'import { DropdownMenu } from "@/shared/ui/patterns/dropdown-menu/DropdownMenu";\n',
        FILES,
      ),
    ).toBe('import { DropdownMenu } from "./DropdownMenu";\n');
  });

  it("keeps the quote style, type-only imports, re-exports and file extensions working", () => {
    const code = [
      "import type { Item } from '@/shared/ui/patterns/dropdown-menu/DropdownMenu.tsx';",
      'export { DropdownMenu } from "@/shared/ui/patterns/dropdown-menu/DropdownMenu";',
      'import "@/shared/ui/patterns/dropdown-menu/DropdownMenu";',
    ].join("\n");
    expect(toPortableSource(code, FILES)).toBe(
      [
        "import type { Item } from './DropdownMenu';",
        'export { DropdownMenu } from "./DropdownMenu";',
        'import "./DropdownMenu";',
      ].join("\n"),
    );
  });

  it("leaves packages, relative paths and files that are not offered alone", () => {
    const code = [
      'import { useState } from "react";',
      'import { Tabs } from "@/shared/ui/patterns/tabs/Tabs";',
      'import { DropdownMenu } from "./DropdownMenu";',
      'const text = "from @/shared/ui/patterns/dropdown-menu/DropdownMenu";',
    ].join("\n");
    expect(toPortableSource(code, FILES)).toBe(code);
  });
});

describe("portableSources", () => {
  it("keeps file names and roles and rewrites the loaded text", async () => {
    const [component, usage] = portableSources([
      {
        fileName: "DropdownMenu.tsx",
        role: "Component",
        load: async () => ({ default: "export function DropdownMenu() {}\n" }),
      },
      {
        fileName: "DropdownMenuDemo.tsx",
        role: "Usage",
        load: async () => ({
          default:
            'import { DropdownMenu } from "@/shared/ui/patterns/dropdown-menu/DropdownMenu";\n',
        }),
      },
    ]);

    expect(component).toMatchObject({ fileName: "DropdownMenu.tsx", role: "Component" });
    expect(usage).toMatchObject({ fileName: "DropdownMenuDemo.tsx", role: "Usage" });
    expect((await component!.load()).default).toBe("export function DropdownMenu() {}\n");
    expect((await usage!.load()).default).toBe('import { DropdownMenu } from "./DropdownMenu";\n');
  });
});
