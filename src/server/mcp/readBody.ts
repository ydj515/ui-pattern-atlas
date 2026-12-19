/**
 * The body as UTF-8 text, or null as soon as it passes `limit` bytes. Reading chunk by chunk
 * stops an oversized POST before it is buffered whole; Content-Length alone would miss chunked
 * bodies, and Workers isolates have far less memory than the largest body Cloudflare accepts.
 */
export async function readBodyWithin(request: Request, limit: number): Promise<string | null> {
  if (Number(request.headers.get("Content-Length")) > limit) return null;
  if (request.body === null) return "";

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  let chunk = await reader.read();
  while (!chunk.done) {
    size += chunk.value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(chunk.value);
    chunk = await reader.read();
  }

  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const part of chunks) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  return new TextDecoder().decode(bytes);
}
