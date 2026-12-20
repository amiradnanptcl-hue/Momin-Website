/* eslint-disable @typescript-eslint/no-require-imports -- Offline film renderer, no client dependency. */
// Run from the repository root with @napi-rs/canvas and FFmpeg available.
// Positions are in a 4:5 master. Leave room for the header and live EN/UR type.
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
const master = createCanvas(800, 1000);
const g = master.getContext("2d");
const orange = "#ff6929",
  paper = "#fff5df";
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const out = (x) => 1 - (1 - clamp(x)) ** 3;
const tau = 2 * Math.PI;

function shot(image, width, x, y, angle = 0) {
  const height = (width * image.height) / image.width;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.drawImage(image, -width / 2, -height / 2, width, height);
  g.restore();
}
function line(x, y, x2, y2, color, w) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x2, y2);
  g.lineWidth = w;
  g.strokeStyle = color;
  g.stroke();
}
function focus(x, y, width, height, t) {
  g.save();
  g.translate(x, y);
  g.globalAlpha = 0.95 * ease(t * 4);
  const open = 1 + 0.33 * (1 - out(t * 2.7));
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      const a = i * width * 0.5 * open,
        b = j * height * 0.5 * open;
      line(a, b, a - i * 29, b, orange, 5);
      line(a, b, a, b - j * 29, orange, 5);
    }
  g.restore();
}
function flare(x, y, size, intensity) {
  if (intensity <= 0) return;
  g.save();
  g.globalCompositeOperation = "screen";
  g.globalAlpha = clamp(intensity);
  const light = g.createRadialGradient(x, y, 0, x, y, size);
  light.addColorStop(0, "#ffe0a5");
  light.addColorStop(0.23, "#ff6a21ad");
  light.addColorStop(1, "#ff4e0000");
  g.fillStyle = light;
  g.fillRect(0, 0, 800, 1000);
  g.restore();
}
function lens(image, t) {
  // Track the left lens as the camera settles on the array.
  const settle = out(t * 2);
  const x = 346 - 36 * settle,
    y = 535 + 13 * settle,
    s = 1.32 - 0.23 * settle + 0.045 * t;
  const r = (186 * s) / 1.1;
  shot(image, 1000 * s, x + 198 * s, y - 27 * s);
  g.save();
  g.translate(x, y);
  g.rotate(t * 0.73);
  g.globalAlpha = out(t * 6);
  for (let i = 0; i < 96; i++) {
    g.rotate(tau / 96);
    line(
      0,
      r,
      0,
      r + (i % 12 === 0 ? 26 : i % 3 === 0 ? 15 : 7),
      i % 12 === 0 ? orange : paper,
      i % 12 === 0 ? 5 : 2.4,
    );
  }
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(0, 0, r - 13, 0, 0.87 * out(t * 3));
    g.lineWidth = 3;
    g.strokeStyle = i % 2 ? paper : orange;
    g.stroke();
    g.rotate(tau / 4);
  }
  g.restore();
  flare(800 - 490 * t, 180, 490, 0.3);
}
function frame([bench, scope, award, scan], n) {
  g.fillStyle = "#060a0b";
  g.fillRect(0, 0, 800, 1000);
  if (n < 60) {
    const t = n / 60,
      zoom =
        1 + 0.068 * out(t * 1.4) + 0.045 * t + 0.24 * ease((t - 0.85) / 0.22);
    // The cut travels through the lens, keeping the hands in the same place.
    shot(bench, 800 * zoom, 300 + 100 * zoom, 586 - 96 * zoom);
    const x = 300 - 58 * zoom,
      y = 586 + 102 * zoom;
    if (t < 0.86) focus(x, y, 293 * zoom, 186 * zoom, t - 0.06);
    const iris = clamp((t - 0.8) * 5);
    if (iris > 0) {
      g.save();
      g.beginPath();
      g.arc(x, y, 840 * iris ** 2, 0, tau);
      g.clip();
      lens(scope, iris * 0.1);
      g.restore();
      flare(x, y, 410, 0.42 * Math.sin(iris * Math.PI));
    }
  } else if (n < 100) {
    lens(scope, 0.1 + (n - 60) / 40);
    flare(830 - (n - 94) * 101, 450, 660, 0.45 * ease((n - 94) / 6));
  } else {
    // A match cut from the scan to the original print in Momin's hands.
    const t = (n - 100) / 92;
    const reveal = ease((n - 121) / 15);
    const pull = 1 + 0.042 * (1 - out((t - 0.28) * 1.7));
    const x = 350,
      y = 632;
    shot(award, 800 * pull, x + 50 * pull, y + 138 * pull);
    const headroom = g.createLinearGradient(0, 60, 0, 176);
    headroom.addColorStop(0, "#060a0b");
    headroom.addColorStop(1, "#060a0b00");
    g.fillStyle = headroom;
    g.fillRect(0, 0, 800, 180);
    if (n < 136) {
      const alpha = 1 - ease((n - 129) / 7);
      g.fillStyle = "rgba(6,10,11," + 0.88 * (1 - reveal) + ")";
      g.fillRect(0, 0, 800, 1000);
      g.save();
      g.globalAlpha = alpha;
      const width = 1210 - 175 * out((n - 100) / 21);
      shot(
        scan,
        width + (201 - width) * reveal,
        400 - 50 * reveal,
        515 + 117 * reveal,
        -0.035 + 0.11 * reveal,
      );
      g.restore();
    }
    if (n >= 134 && n < 186) focus(x, y, 243, 187, (n - 134) / 44);
    flare(875, 330, 420, 0.22 * (1 - reveal));
  }
  // One soft vignette across all shots. No facial effects or image synthesis.
  const v = g.createRadialGradient(400, 475, 270, 400, 475, 658);
  v.addColorStop(0, "#05090a00");
  v.addColorStop(1, "#05090a68");
  g.fillStyle = v;
  g.fillRect(0, 0, 800, 1000);
}
async function render() {
  const shots = await Promise.all(
    [
      "momin/microscope-work-2.jpeg",
      "lab/optics.webp",
      "momin/certificate-ceremony-new.jpeg",
      "momin/certificate.jpeg",
    ].map((f) => loadImage("public/" + f)),
  );
  const output = (variant, size, crf) => [
    "-vf",
    "scale=" + size + ":-2:flags=lanczos,format=yuv420p",
    "-c:v",
    "libx264",
    "-threads",
    "2",
    "-preset",
    "medium",
    "-crf",
    crf,
    "-profile:v",
    "main",
    "-level",
    "3.1",
    "-g",
    "30",
    "-movflags",
    "+faststart",
    "-an",
    "public/studio/intro-" + variant + ".mp4",
  ];
  const encoder = spawn(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-video_size",
      "800x1000",
      "-framerate",
      "30",
      "-i",
      "pipe:0",
      ...output("lite", 576, 25),
      ...output("web", 800, 23),
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = once(encoder, "close");
  for (let i = 0; i < 192; i++) {
    frame(shots, i);
    if (!encoder.stdin.write(Buffer.from(master.data())))
      await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  if ((await done)[0] !== 0) throw Error("Could not encode the intro");
}
render();
