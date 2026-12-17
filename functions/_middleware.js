// Pages serves complete files for Range requests. Only the staged MP4 paths
// in _routes.json reach this middleware. All other assets stay on static Pages.
function parseRange(value, length) {
  // Ignore malformed and multipart headers, as permitted by RFC 9110.
  const m = /^bytes=(\d*)-(\d*)$/i.exec(value.trim());
  if (!m || (!m[1] && !m[2])) return null;
  const start = m[1] ? Number(m[1]) : Math.max(length - Number(m[2]), 0);
  const end = m[1] && m[2] ? Number(m[2]) : length - 1;
  if (m[1] && m[2] && end < start) return null;
  return [start, Math.min(end, length - 1)];
}

async function transfer(body, output, start, end) {
  const input = body.getReader();
  const writer = output.getWriter();
  let offset = 0;
  try {
    while (offset <= end) {
      const { done, value } = await input.read();
      if (done) throw new Error("Truncated video asset");
      const next = offset + value.byteLength;
      if (next > start) {
        const from = Math.max(0, start - offset);
        const to = Math.min(value.byteLength, end + 1 - offset);
        await writer.write(value.subarray(from, to));
      }
      offset = next;
    }
    await writer.close();
  } catch (error) {
    await writer.abort(error).catch(() => {});
  } finally {
    await input.cancel().catch(() => {});
  }
}

export async function onRequest({ request, env, next, waitUntil }) {
  if (!["GET", "HEAD"].includes(request.method) ||
      !new URL(request.url).pathname.endsWith(".mp4")) return next();

  const source = new Request(request);
  source.headers.delete("Range");
  source.headers.delete("If-Range");
  const asset = await env.ASSETS.fetch(source);
  const headers = new Headers(asset.headers);
  const length = Number(headers.get("X-Video-Bytes") || headers.get("Content-Length"));
  headers.delete("X-Video-Bytes");
  const encoding = headers.get("Content-Encoding");
  if (asset.status !== 200 || !Number.isSafeInteger(length) || length < 1 ||
      (encoding && encoding !== "identity") || !headers.get("Content-Type")?.startsWith("video/mp4")) {
    return asset;
  }

  headers.set("Accept-Ranges", "bytes");
  const full = () => new Response(asset.body, { headers });
  const condition = request.headers.get("If-Range");
  if (condition && (condition.startsWith("W/") ||
      (condition !== headers.get("ETag") && condition !== headers.get("Last-Modified")))) {
    return full();
  }
  const range = parseRange(request.headers.get("Range") || "", length);
  if (!range || request.method === "HEAD" || !asset.body) return full();

  const [start, end] = range;
  if (start >= length) {
    waitUntil(asset.body.cancel().catch(() => {}));
    headers.set("Content-Range", "bytes */" + length);
    headers.set("Content-Length", "0");
    headers.set("Cache-Control", "no-store");
    return new Response(null, { status: 416, headers });
  }
  const size = end - start + 1;
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + length);
  headers.set("Content-Length", String(size));
  // Workers derives Content-Length from the stream. Keep memory use bounded.
  const stream = new FixedLengthStream(size);
  waitUntil(transfer(asset.body, stream.writable, start, end));
  return new Response(stream.readable, { status: 206, headers });
}
