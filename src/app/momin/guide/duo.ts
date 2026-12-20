import type { Points } from "./rig";
import { profile } from "./profiles";

// One landscape texture, sampled on both sides of the moving hinge.
function innerDisplay() {
  const screen = document.createElement("canvas");
  screen.width = 768;
  screen.height = 540;
  const g = screen.getContext("2d")!;
  const sky = g.createLinearGradient(0, 0, 100, 540);
  sky.addColorStop(0, "#092642");
  sky.addColorStop(0.54, "#7fb9db");
  sky.addColorStop(0.82, "#ffe5c3");
  g.fillStyle = sky;
  g.fillRect(0, 0, 768, 540);
  for (let i = 0; i < 7; i++) {
    const y = 268 + i * 38;
    const slope = g.createLinearGradient(0, y - 65, 35, y + 88);
    slope.addColorStop(0, i < 3 ? "#f9ead5" : "#ffc071");
    slope.addColorStop(0.32, i < 3 ? "#72645c" : "#854724");
    slope.addColorStop(1, "#100f18");
    g.fillStyle = slope;
    g.beginPath();
    for (let x = 0; x <= 768; x += 2) {
      const wave = Math.sin(x / 122 + i * 3.6);
      const peak =
        i < 3
          ? Math.abs(Math.sin(x / 45 + i) * Math.cos(x / 67)) * 53 +
            4 * Math.sin(x * 0.33)
          : 0;
      g.lineTo(x, y + 54 * wave - peak);
    }
    g.lineTo(768, 540);
    g.lineTo(0, 540);
    g.fill();
  }
  return screen;
}

const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

// Apple lists 164.6 × 117.8 × 5.2 mm open. The profile holds the closed dimensions.
// Both the poster baker and the live orbit use these same orthographic planes.
export function makeDuo(canvas: HTMLCanvasElement, atlas: HTMLImageElement) {
  const g = canvas.getContext("2d")!;
  const display = innerDisplay();
  const { h, z } = profile("iPhone Duo");
  const w = 164.6 / 2,
    thick = 5.2;
  const mm = (h * 1.04) / 512;
  const metal = g.createLinearGradient(0, -h / 2, 0, h / 2);
  ["#68625c", "#f4ede3", "#89827f", "#dfd3bf", "#fefcf3", "#a0978e"].forEach(
    (color, i) => metal.addColorStop(i / 5, color),
  );

  return function render(yaw = 0, pitch = 0, time = 1) {
    const unfold = ease((time - 0.06) / 0.4);
    // Hold the fully open screen for a beat before the layers separate.
    const spread = ease((time - 0.65) / 0.33);
    const angle = Math.PI * (1 - unfold);
    const swivel = Math.sin(angle);
    const ry = 0.21 - 0.37 * unfold - 0.86 * spread - 0.22 * swivel + yaw;
    const rx = 0.08 + 0.18 * swivel + 0.22 * spread + pitch;
    const rz = -0.09 + 0.23 * spread;
    const scale =
      canvas.height /
      (138 +
        9 * unfold +
        55 * spread +
        18 * swivel +
        48 * Math.abs(Math.sin(yaw)) +
        130 * Math.abs(pitch));
    const cos = Math.cos,
      sin = Math.sin;
    const axis = (x: number, y: number) => [
      scale * (x * cos(rz) - y * sin(rz)),
      scale * (x * sin(rz) + y * cos(rz)),
    ];
    const X = axis(cos(ry), sin(ry) * sin(rx)),
      Y = axis(0, cos(rx)),
      Z = axis(sin(ry), -cos(ry) * sin(rx));
    const shift = (w * (1 - cos(angle))) / 4;
    function point(x: number, y: number, d: number) {
      return [0, 1].map(
        (i) =>
          (i ? canvas.height : canvas.width) / 2 +
          X[i] * (x - shift) +
          Y[i] * y +
          Z[i] * (d - swivel * w * 0.34),
      );
    }
    // Hinge pivot is on the screen surface. The left housing travels around
    // it, so the two display faces meet and the two cases stack when closed.
    function plane(x: number, y: number, d: number, a = 0, mirror = false) {
      const [cx, cy] = point(
        x * cos(a) + d * sin(a),
        y,
        d * cos(a) - x * sin(a),
      );
      const u = axis(cos(ry + a), sin(ry + a) * sin(rx));
      const sign = mirror ? -1 : 1;
      g.setTransform(sign * u[0], sign * u[1], Y[0], Y[1], cx, cy);
    }
    function rect(
      width: number,
      height: number,
      r: number | number[],
      fill: CanvasGradient | string,
    ) {
      g.beginPath();
      if (g.roundRect) g.roundRect(-width / 2, -height / 2, width, height, r);
      else g.rect(-width / 2, -height / 2, width, height);
      g.fillStyle = fill;
      g.fill();
    }
    function tile(index: number, height = 512) {
      g.drawImage(
        atlas,
        (index % 3) * 384,
        Math.floor(index / 3) * 512,
        384,
        height,
        -192 * mm,
        -256 * mm,
        384 * mm,
        height * mm,
      );
    }
    const front = cos(ry) > 0;
    const gap = ((z - 2 * thick) * (1 - unfold)) / 2;
    function half(left: boolean) {
      const sign = left ? -1 : 1,
        x = (sign * w) / 2,
        a = left ? angle : 0;
      const near = cos(ry + a) > 0;
      const corners = left ? [12, 1, 1, 12] : [1, 12, 12, 1];
      const depth = -gap - thick / 2;
      const count = Math.ceil(scale * thick);
      for (let i = 0; i <= count; i++) {
        plane(x, 0, depth + (near ? 1 : -1) * thick * (i / count - 0.5), a);
        rect(w, h, corners, i === count - 1 ? "#fff4da" : metal);
      }
      if (near) {
        plane(x, 0, -gap, a);
        rect(w - 1, h - 1, corners, "#282830");
        tile(2);
        if (!left) {
          plane(x, h / 2 - 1, -gap, a);
          rect(11, 2.4, 1, "#0c0c10");
        }
      } else {
        plane(x, 0, -gap - thick, a, true);
        if (!left && spread) tile(7);
        else tile(left ? 0 : 1);
      }
    }
    function panel(left: boolean) {
      const a = left ? angle : 0;
      if (cos(ry + a) < 0 && !spread) return;
      const x = ((left ? -1 : 1) * w) / 2,
        depth = spread * 108 - gap;
      const corners = left ? [12, 0, 0, 12] : [0, 12, 12, 0];
      plane(x, 0, depth, a);
      rect(w + 0.15, h, corners, metal);
      plane(x, 0, depth + 0.58, a);
      rect(w + 0.15, h - 0.9, corners, "#080910");
      if (cos(ry + a) < 0) return;
      g.save();
      g.translate(left ? 1.1 : -1.1, 0);
      rect(w - 1.6, h - 4.6, left ? [10, 0, 0, 10] : [0, 10, 10, 0], "#10131a");
      g.clip();
      g.drawImage(
        display,
        left ? 0 : 384,
        0,
        384,
        540,
        -w / 2 + 0.8,
        -h / 2 + 2.3,
        w - 1.6,
        h - 4.6,
      );
      const gloss = g.createLinearGradient(-w - x, -h / 2, w - x, h / 2);
      gloss.addColorStop(0, "#ffffff47");
      gloss.addColorStop(0.44, "#ffffff03");
      gloss.addColorStop(
        1,
        "rgba(0,5,18," + (0.17 + (left ? 0.4 * swivel : 0)) + ")",
      );
      g.fillStyle = gloss;
      g.fillRect(-w / 2, -h / 2, w, h);
      g.restore();
    }
    g.resetTransform();
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (!spread) {
      half(false);
      panel(false);
      plane(0, 0, 0);
      rect(2, h - 4, 1, metal);
      half(true);
      panel(true);
      return;
    }

    const layers = [
      () => {
        plane(w / 2, 0, -97 * spread);
        tile(1);
      },
      () => {
        plane(w / 2, 0, -51 * spread);
        tile(6);
      },
      () => {
        half(false);
        half(true);
        plane(0, 0, 0);
        rect(2, h - 4, 1, metal);
      },
      () => {
        plane(w / 2, 0, 20 * spread);
        tile(4);
        tile(5, 300);
      },
      () => {
        plane(-8, 10 * spread, 39 * spread);
        tile(3);
      },
      () => {
        panel(false);
        panel(true);
      },
    ];
    if (!front) layers.reverse();
    for (const draw of layers) draw();
    // The interactive controls use the resting projection, never moving pins.
    if (time !== 1 || yaw || pitch) return;
    const anchors: Points = {};
    for (const [key, x, y, d] of [
      ["screen", -29, -8, 108],
      ["battery", -25, 14, 39],
      ["board", 65, 0, 20],
      ["lens", w / 2 - 28, -40, -97],
      ["port", w / 2, h / 2 - 1, 0],
    ] as const) {
      const [u, v] = point(x, y, d);
      anchors[key] = [
        Math.round((u * 10000) / canvas.width) / 100,
        Math.round((v * 10000) / canvas.height) / 100,
      ];
    }
    return anchors;
  };
}
