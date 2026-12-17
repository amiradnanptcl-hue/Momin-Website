// Only the two public pages, their runtime and approved media belong on a CDN.
// Run after a clean Next static export. Never add the source tree to a deployment.
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

const target = process.argv[2];
if (!["netlify", "vercel"].includes(target))
  throw new Error("Choose netlify or vercel");
const stage = join("dist", target);
const root = target === "vercel" ? join(stage, "public") : stage;
const videos = [];
const pages = ["index.html", "momin.html", "404.html"];
const photos = new Set([
  "certificate-ceremony-new.jpeg",
  "certificate.jpeg",
  "extra2.jpeg",
  "lab-relaxed.jpeg",
  "lab-sitting-relaxed.jpeg",
  "lab-work.jpeg",
  "microscope-setup.jpeg",
  "microscope-work-2.jpeg",
  "team-photo.jpeg",
  "training-center-pose.jpeg",
]);

function approved(file) {
  if (
    pages.includes(file) ||
    ["icon.svg", "index.txt", "momin.txt"].includes(file)
  )
    return true;
  if (/^__next\.[\w.]+\.txt$/.test(file)) return true;
  if (file.startsWith("_next/static/"))
    return /\.(?:js|css|woff2?|json|svg)$/.test(file);
  if (file.startsWith("momin/")) return photos.has(file.slice(6));
  if (["studio/at-the-bench.mp4", "lab/open.mp4"].includes(file)) return false;
  if (["studio/Momin-Ali.vcf", "studio/fonts/OFL.txt"].includes(file))
    return true;
  return /^(?:studio|lab|checkup)\/[\w./-]+\.(?:jpg|webp|avif|mp4|svg|woff2)$/.test(
    file,
  );
}

function copy(dir = "") {
  for (const entry of readdirSync(join("out", dir), { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const file = dir ? dir + "/" + entry.name : entry.name;
    if (entry.isSymbolicLink())
      throw new Error("Unexpected link in static export");
    if (entry.isDirectory()) {
      if (dir || ["_next", "momin", "lab", "studio", "checkup"].includes(file))
        copy(file);
    } else if (entry.isFile() && approved(file)) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      copyFileSync(join("out", file), join(root, file));
      if (file.endsWith(".mp4")) videos.push("/" + file);
    }
  }
}

for (const path of ["out", "dist", stage]) {
  if (existsSync(path) && !lstatSync(path).isDirectory())
    throw new Error("Expected a real directory");
}
rmSync(stage, { recursive: true, force: true });
copy();
for (const file of [
  ...pages,
  "index.txt",
  "momin.txt",
  "icon.svg",
  "studio/ifix-momin-ali.jpg",
  "studio/Momin-Ali.vcf",
  ...Array.from(photos, (name) => "momin/" + name),
]) {
  if (!existsSync(join(root, file)))
    throw new Error("Missing public file " + file);
}

// Next inserts different hydration data on each build. Pin the exact bytes after
// the host-specific origin is set. Never rewrite the HTML after hashing it.
const scripts = new Set();
for (const file of pages) {
  const html = readFileSync(join(root, file), "utf8").replace(/\r\n?/g, "\n");
  const inline = [
    ...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),
  ].filter((m) => m[1]);
  if (!inline.length)
    throw new Error("Review changed script markup in " + file);
  for (const [, body] of inline) {
    scripts.add(
      "'sha256-" + createHash("sha256").update(body).digest("base64") + "'",
    );
  }
}

const policy = [
  "default-src 'self'",
  "base-uri 'none'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "frame-src 'none'",
  "form-action 'none'",
  "connect-src 'self'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' " + [...scripts].join(" "),
  "script-src-attr 'none'",
  "upgrade-insecure-requests",
].join("; ");
const security = {
  "Content-Security-Policy": policy,
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy":
    "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};
const rules = [
  ["", security],
  ["/_next/static", { "Cache-Control": "public, max-age=31536000, immutable" }],
  [
    "/checkup",
    { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  ],
];
if (target === "netlify") {
  if (process.env.CF_PAGES === "1") {
    // Keep Netlify and Vercel exports unchanged. Match Netlify's HTTPS policy.
    security["Strict-Transport-Security"] = "max-age=31536000";
    if (!videos.length) throw new Error("No approved video assets");
    writeFileSync(
      join(root, "_routes.json"),
      JSON.stringify({ version: 1, include: videos.sort(), exclude: [] }) + "\n",
    );
  }
  const headers = rules.flatMap(([path, fields]) => [
    path + "/*",
    ...Object.entries(fields).map(([k, v]) => "  " + k + ": " + v),
  ]);
  if (process.env.CF_PAGES === "1") {
    // Pages can add Content-Length only after the Function has run.
    // Pass the exact size of each staged video to the Function with the asset.
    for (const video of videos) {
      const size = lstatSync(join(root, video)).size;
      headers.push(video, "  X-Video-Bytes: " + size);
    }
  }
  writeFileSync(join(root, "_headers"), headers.join("\n") + "\n");
  writeFileSync(join(root, "_redirects"), "/at-the-bench /index.html 200\n");
} else {
  writeFileSync(
    join(stage, "vercel.json"),
    JSON.stringify(
      {
        framework: null,
        buildCommand: null,
        outputDirectory: "public",
        cleanUrls: true,
        rewrites: [{ source: "/at-the-bench", destination: "/" }],
        headers: rules.map(([path, fields]) => ({
          source: path + "/(.*)",
          headers: Object.entries(fields).map(([key, value]) => ({
            key,
            value,
          })),
        })),
      },
      null,
      2,
    ) + "\n",
  );
}
console.log("Staged", stage, "with", scripts.size, "inline script hashes");
