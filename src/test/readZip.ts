import { expect } from "vitest";

import { crc32 } from "@/shared/lib/zip";

/** Reads a stored-only archive back through its central directory, as unzip tools do. */
export function readZip(archive: Uint8Array): { path: string; content: string }[] {
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength);
  const end = archive.byteLength - 22;
  expect(view.getUint32(end, true)).toBe(0x06054b50);
  const count = view.getUint16(end + 10, true);
  let cursor = view.getUint32(end + 16, true);
  const decoder = new TextDecoder();
  const files = [];
  for (let index = 0; index < count; index++) {
    expect(view.getUint32(cursor, true)).toBe(0x02014b50);
    const crc = view.getUint32(cursor + 16, true);
    const size = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const path = decoder.decode(archive.subarray(cursor + 46, cursor + 46 + nameLength));
    expect(view.getUint32(localOffset, true)).toBe(0x04034b50);
    const dataStart = localOffset + 30 + view.getUint16(localOffset + 26, true);
    const data = archive.subarray(dataStart, dataStart + size);
    expect(crc32(data)).toBe(crc);
    files.push({ path, content: decoder.decode(data) });
    cursor += 46 + nameLength;
  }
  return files;
}
