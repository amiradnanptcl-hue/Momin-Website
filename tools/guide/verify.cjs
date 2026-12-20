/* eslint-disable @typescript-eslint/no-require-imports -- This CommonJS test registers a synchronous TypeScript require hook. */
// Run with node tools/guide/verify.cjs. Uses the same TypeScript modules as the website.
const fs = require("node:fs"),
  assert = require("node:assert/strict"),
  path = require("node:path"),
  ts = require("typescript");
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (module, filename) =>
    module._compile(
      ts.transpileModule(fs.readFileSync(filename, "utf8"), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2020,
          esModuleInterop: true,
          jsx: ts.JsxEmit.ReactJSX,
        },
      }).outputText,
      filename,
    );
const base = "../../src/app/momin/guide/";
const { device, modelNames } = require(base + "device"),
  { paths } = require(base + "paths"),
  { symptomFrame } = require(base + "framing"),
  { partTitle } = require(base + "chapterNames"),
  { guideFigures } = require(base + "artwork");
const { modelFacts } = require(base + "catalog");
const assets = require("./image-sources.json"),
  numbers = require(base + "numbers.json"),
  chapters = require(base + "chapters.json"),
  diagrams = require(base + "maps.json"),
  callouts = require(base + "callouts.json"),
  plates = require(base + "plates.json"),
  translations = require(base + "parts-ur.json");
const root = path.resolve(__dirname, "../../public/checkup");
const files = fs
  .readdirSync(root)
  .filter((file) => file !== "spatial" && file !== "turn");
assert.equal(fs.readdirSync(path.join(root, "turn")).length, modelNames.length);
const { profile } = require(base + "profiles"),
  points = require(base + "points.json");
assert.equal(Object.keys(points).length, modelNames.length);
for (const name of modelNames) {
  const d = device(name),
    id = d.entry.docs[0],
    geometry = profile(name);
  const sheet = fs.readFileSync(path.join(root, "turn", id + ".webp"));
  assert.equal(sheet.toString("ascii", 8, 12), "WEBP", name);
  assert.equal(sheet.toString("ascii", 12, 16), "VP8X", name);
  assert.equal(sheet.readUIntLE(24, 3) + 1, 1152, name);
  assert.equal(sheet.readUIntLE(27, 3) + 1, 1536, name);
  assert.ok(sheet[20] & 0x10, name + " needs transparent layer edges");
  assert.ok(geometry.h > geometry.w && geometry.z > 4, name);
  for (const pose of ["front", "back", "inside", "exploded", "port"]) {
    const bytes = fs.readFileSync(
      path.join(root, "spatial", id + "-" + pose + ".webp"),
    );
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP", name);
    assert.ok(bytes.length > 3500);
    for (const pair of Object.values(points[id][pose]))
      assert.ok(
        pair.every((v) => Number.isFinite(v) && v >= 0 && v <= 100),
        name + " " + pose + " " + pair,
      );
  }
  assert.ok(
    points[id].front.up && points[id].front.down && points[id].front.side,
    name,
  );
  if (d.chord && !d.seven) assert.ok(points[id].front.home, name);
}
assert.deepEqual(Object.keys(assets).sort(), files.sort());
for (const file of files) {
  if (/^(loc|inside\w*|layers\w*|ref)-.*\.webp$/.test(file)) {
    assert.equal(assets["thumb-" + file], assets[file], file);
  }
}
const chapterIDs = new Set(
  Object.values(chapters).flatMap((c) => Object.values(c)),
);
for (const id of plates)
  assert.ok(assets["loc-" + id + ".webp"] && chapterIDs.has(id), String(id));
let mappedParts = 0,
  mappedFigures = 0;
for (const [code, sheets] of Object.entries(diagrams)) {
  for (const map of sheets) {
    const key = map.key + "-" + code;
    assert.ok(assets[key + ".webp"] && callouts[key], key);
    const { width, height, radius, points } = callouts[key];
    assert.ok(width > 0 && height > 0 && radius > 0, key);
    assert.equal(points.length, map.parts.length, key);
    const markers = new Set();
    for (const [i, name] of map.parts.entries()) {
      assert.ok(translations[name], name);
      const point = points[i];
      assert.equal(point.length, 4, key);
      assert.ok(
        point.every(
          (v, j) =>
            Number.isInteger(v) && v >= 0 && v < (j % 2 ? height : width),
        ),
        key + " " + name,
      );
      markers.add(point.slice(0, 2).join(","));
      mappedParts++;
    }
    assert.equal(markers.size, points.length, key);
    mappedFigures++;
  }
}
assert.equal(mappedFigures, Object.keys(callouts).length);
let flows = 0,
  steps = 0;
for (const name of modelNames) {
  const d = device(name);
  const {
    docs: [id],
    manual,
  } = d.entry;
  assert.ok(
    assets["mini-" + id + ".webp"] &&
      assets["pair-" + id + ".webp"] &&
      numbers[id].length,
    name,
  );
  const pages = chapters[manual];
  assert.equal(Boolean(manual), Boolean(diagrams[id]?.length), name);
  function validate(pic, issue) {
    const gallery = guideFigures(d, pic, issue, partTitle);
    assert.ok(
      gallery.some((f) => f.image === "pair-" + id),
      name,
    );
    assert.equal(new Set(gallery.map((f) => f.image)).size, gallery.length);
    for (const f of gallery) {
      assert.ok(
        f.title[0] && f.title[1] && !/undefined/.test(f.source),
        f.image,
      );
      assert.ok(assets[f.image + ".webp"], f.image);
      if (f.mode === "model") assert.equal(f.image, "pair-" + id);
      if (f.mode === "photo") {
        assert.ok(f.image.endsWith("-" + id), name);
        assert.ok(assets["thumb-" + f.image + ".webp"], f.image);
        const specs = modelFacts(name);
        assert.ok(specs?.chip && specs.display, name);
      }
      if (f.mode === "part")
        assert.ok(
          Object.values(pages).includes(Number(f.image.slice(4))),
          name,
        );
      if (f.mode === "map")
        assert.ok(
          f.image.endsWith("-" + id) &&
            f.source.endsWith(pages["Internal View"]) &&
            f.parts.length > 0,
          name,
        );
      if (f.mode === "video") {
        assert.equal(pic, "restart");
        assert.ok(assets[path.basename(f.video)]);
        assert.equal(
          f.video,
          d.seven ? "/checkup/restart-1.mp4" : "/checkup/restart-0.mp4",
        );
        assert.ok(!d.duo && (d.seven || !d.chord));
      }
    }
  }
  validate();
  if (d.year >= 2024) {
    const gallery = guideFigures(d, undefined, undefined, partTitle);
    assert.ok(
      gallery.some((f) => f.mode === "photo" && !f.image.startsWith("finish-")),
      name + " needs a dedicated detail photograph",
    );
  }
  if (d.duo) {
    const photos = guideFigures(d, undefined, undefined, partTitle);
    for (const key of [
      "cover",
      "rear",
      "hinge",
      "open",
      "detail",
      "inside",
      "insideBack",
      "layers",
      "layersInner",
      "layersBack",
    ])
      assert.ok(
        photos.some((photo) => photo.image === key + "-" + id),
        key,
      );
    assert.deepEqual(
      photos.slice(0, 5).map((photo) => photo.title[0]),
      ["Camera Detail", "Inner Screen", "Hinge", "Back", "Cover Display"],
    );
    const { battery, board, port } = points[id].inside;
    assert.ok(battery[0] < 50 && port[0] < 50 && board[0] > 50);
    assert.ok(photos.length >= 11 && modelFacts(name).display.includes("/"));
  }
  for (const p of paths(d)) {
    const frame = symptomFrame(id, p.id);
    assert.ok(frame, "Missing symptom image or part for " + name + " " + p.id);
    flows++;
    validate("inspect", p.id);
    for (const s of p.steps) {
      validate(s.pic, p.id);
      steps++;
    }
  }
}
console.log({
  models: modelNames.length,
  flows,
  steps,
  files: files.length,
  manuals: Object.keys(chapters).length,
  mappedFigures,
  mappedParts,
});
