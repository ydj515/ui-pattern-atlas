import { describe, expect, it } from "vitest";

import { crc32, createZip } from "@/shared/lib/zip";
import { readZip } from "@/test/readZip";

describe("createZip", () => {
  it("computes the standard CRC-32", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
    expect(crc32(new Uint8Array())).toBe(0);
  });

  it("stores each file under its path with UTF-8 names and content", () => {
    const entries = [
      { path: "tabs/Tabs.tsx", content: "export const label = '탭';\n" },
      { path: "tabs/README.md", content: "# Tabs\n" },
      { path: "tabs/empty.txt", content: "" },
    ];
    const archive = createZip(entries, new Date(2026, 11, 19, 10, 30, 0));
    expect(readZip(archive)).toEqual(entries);
    const view = new DataView(archive.buffer);
    // Stored, UTF-8 names, and the given modification date.
    expect(view.getUint16(6, true)).toBe(0x0800);
    expect(view.getUint16(8, true)).toBe(0);
    expect(view.getUint16(12, true)).toBe(((2026 - 1980) << 9) | (12 << 5) | 19);
  });

  it("writes a valid empty archive", () => {
    expect(readZip(createZip([]))).toEqual([]);
  });
});
