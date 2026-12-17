import assert from "node:assert/strict";
import test from "node:test";
import { onRequest } from "../functions/_middleware.js";

// Mimic the Workers length guard while exercising the stream under Node.
globalThis.FixedLengthStream ??= class extends TransformStream {
  constructor(length) {
    let written = 0;
    super({
      transform(chunk, controller) {
        written += chunk.byteLength;
        assert.ok(written <= length);
        controller.enqueue(chunk);
      },
      flush() { assert.equal(written, length); },
    });
  }
};

const video = "/lab/turn-web.mp4";
const bytes = Uint8Array.from({ length: 1024 }, (_, i) => i % 251);
const etag = '"clip-v1"';

async function check(range, { path = video, method = "GET", ifRange, edgeSize } = {}) {
  const headers = new Headers();
  if (range) headers.set("Range", range);
  if (ifRange) headers.set("If-Range", ifRange);
  const request = new Request("https://example.test" + path, { method, headers });
  const jobs = [];
  let passed = false;
  // Static Pages returns the complete asset even for Range requests.
  const asset = (req = request) => new Response(req.method === "HEAD" ? null : bytes, {
    headers: {
      "Content-Type": path === video ? "video/mp4" : "image/webp",
      [edgeSize ? "X-Video-Bytes" : "Content-Length"]: String(bytes.length),
      "X-Content-Type-Options": "nosniff",
      ETag: etag,
    },
  });
  const response = await onRequest({
    request, env: { ASSETS: { fetch: asset } },
    next(req) { passed = true; return asset(req); },
    waitUntil(job) { jobs.push(job); },
  });
  const body = new Uint8Array(await response.arrayBuffer());
  await Promise.all(jobs);
  return { status: response.status, headers: response.headers, body, passed };
}

for (const [range, start, end, ifRange] of [
  ["bytes=100-199", 100, 199],
  ["bytes=970-", 970, 1023],
  ["bytes=-32", 992, 1023],
  ["bytes=900-1300", 900, 1023, etag],
]) {
  test(range, async () => {
    const result = await check(range, { ifRange });
    assert.equal(result.status, 206);
    assert.equal(result.headers.get("Content-Range"), `bytes ${start}-${end}/1024`);
    assert.equal(result.headers.get("Content-Length"), String(end - start + 1));
    assert.equal(result.headers.get("Content-Type"), "video/mp4");
    assert.equal(result.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(result.headers.get("ETag"), etag);
    assert.deepEqual(result.body, bytes.slice(start, end + 1));
  });
}

test("unsatisfiable range", async () => {
  const result = await check("bytes=1024-");
  assert.equal(result.status, 416);
  assert.equal(result.headers.get("Content-Range"), "bytes */1024");
});

test("invalid range", async () => {
  const result = await check("bytes=abc-def");
  assert.ok([200, 416].includes(result.status));
  if (result.status === 200) assert.deepEqual(result.body, bytes);
});

for (const [name, range, options] of [
  ["regular GET", null, {}],
  ["stale If-Range", "bytes=100-199", { ifRange: '"old"' }],
  ["HEAD", "bytes=100-199", { method: "HEAD" }],
  ["nonvideo passthrough", "bytes=100-199", { path: "/lab/exploded.webp" }],
]) {
  test(name, async () => {
    const result = await check(range, options);
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("Content-Range"), null);
    assert.deepEqual(result.body, options.method === "HEAD" ? new Uint8Array() : bytes);
    if (options.path) assert.equal(result.passed, true);
  });
}

test("suffix of zero bytes is unsatisfiable", async () => {
  const result = await check("bytes=-0");
  assert.equal(result.status, 416);
  assert.equal(result.body.length, 0);
});

test("multipart ranges fall back to the full representation", async () => {
  const result = await check("bytes=0-9,15-20");
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, bytes);
});

test("Pages asset without an internal Content-Length", async () => {
  const result = await check("bytes=0-1", { edgeSize: true });
  assert.equal(result.status, 206);
  assert.equal(result.headers.get("Content-Range"), "bytes 0-1/1024");
  assert.equal(result.headers.has("X-Video-Bytes"), false);
  assert.deepEqual(result.body, bytes.slice(0, 2));
});
