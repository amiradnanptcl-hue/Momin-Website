import { asset } from "./photoUrl";
import type { Points } from "./rig";
import { profile } from "./profiles";

// The same Star White landscape as the product gallery, mapped across the
// fold. Decode it once per selected Duo, never during an animation frame.
export async function loadDuo(
  canvas: HTMLCanvasElement,
  atlas: HTMLImageElement,
  base = "/checkup/",
) {
  const display = new Image();
  if (base.startsWith("https://")) display.crossOrigin = "anonymous";
  display.src = asset("pair-301318", base);
  await display.decode();
  return makeDuo(canvas, atlas, display);
}

const ease = (x: number) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

// Apple lists 164.6 × 117.8 × 5.2 mm open. The profile holds the closed dimensions.
// Both the poster baker and the live orbit use these same orthographic planes.
function makeDuo(
  canvas: HTMLCanvasElement,
  atlas: HTMLImageElement,
  display: HTMLImageElement,
) {
  const g = canvas.getContext("2d")!;
  const { h, z } = profile("iPhone Duo");
  const w = 164.6 / 2,
    thick = 5.2;
  const mm = (h * 1.04) / 512;
  const metal = g.createLinearGradient(0, -h / 2, 0, h / 2);
  ["#68625c", "#f4ede3", "#89827f", "#dfd3bf", "#fefcf3", "#a0978e"].forEach(
    (color, i) => metal.addColorStop(i / 5, color),
  );

  return function render(yaw = 0, pitch = 0, time = 1, inside = false) {
    // Keep the hinge on the display surface. Move the camera separately:
    // examine the cover, unfold, hold on the uninterrupted inner display,
    // then pull away as the rear glass, coil, cells and display separate.
    const phase = (from: number, to: number) =>
      ease((time - from) / (to - from));
    const unfold = inside ? 1 : phase(0.128, 0.482);
    const spread = inside ? 0 : phase(0.64, 0.985);
    const inspect = inside ? 1 - phase(0.05, 0.98) : 0;
    const lift = inside ? phase(0.065, 0.57) : phase(0.648, 0.947);
    const cellsOut = inside
      ? phase(0.2, 0.49) * (1 - phase(0.49, 0.92))
      : phase(0.715, 0.963);
    const boardsOut = inside
      ? phase(0.24, 0.49) * (1 - phase(0.49, 0.78))
      : phase(0.76, 0.978);
    const angle = Math.PI * (1 - unfold);
    const swivel = Math.sin(angle);
    const wide = inside ? 0 : phase(0.33, 0.622) * (1 - phase(0.62, 0.83));
    const ry =
      0.21 -
      0.37 * unfold -
      0.86 * spread -
      0.22 * swivel +
      yaw +
      0.31 * (1 - phase(0, 0.265)) * (inside ? 0 : 1) +
      0.22 * wide -
      0.54 * inspect;
    const rx =
      0.08 +
      0.18 * swivel +
      0.22 * spread +
      pitch -
      0.085 * wide +
      0.25 * inspect;
    const rz = -0.09 + 0.23 * spread + 0.1 * wide - 0.06 * inspect;
    const scale =
      canvas.height /
      (138 +
        9 * unfold +
        55 * spread +
        18 * swivel +
        16 * Math.sin(Math.PI * spread) +
        24 * inspect -
        12 * wide +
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
    // The reflection is in glass coordinates, continuous across the seam.
    function reflection(x: number, progress: number) {
      if (progress <= 0 || progress >= 1) return;
      const beam = w * 1.82 * (2 * progress - 1) - x;
      const shine = g.createLinearGradient(beam - 36, -13, beam + 36, 13);
      shine.addColorStop(0, "#ffffff00");
      shine.addColorStop(0.41, "#fff7dc12");
      shine.addColorStop(0.55, "#ffffff47");
      shine.addColorStop(0.59, "#ffffff27");
      shine.addColorStop(1, "#d8faff00");
      g.fillStyle = shine;
      g.fillRect(-w / 2, -h / 2, w, h);
    }
    const front = cos(ry) > 0;
    const gap = ((z - 2 * thick) * (1 - unfold)) / 2;
    function half(left: boolean) {
      const sign = left ? -1 : 1,
        x = (sign * w) / 2,
        a = left ? angle : 0;
      const near = cos(ry + a) > 0;
      const edge = 1 + 9 * (1 - unfold);
      const corners = left ? [12, edge, edge, 12] : [edge, 12, 12, edge];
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
        if (left) {
          plane(x, h / 2 - 1, -gap, a);
          rect(11, 2.4, 1, "#0c0c10");
        } else {
          // Only the outer display side has a port. The other bottom
          // edge holds the speaker and Taptic Engine.
          plane(x, h / 2 - 7, -gap, a);
          rect(52, 12, 2, "#16161b");
          rect(32, 9, 1, "#34353b");
          for (let i = -2; i <= 2; i++) {
            plane(x + i * 2.2, h / 2 - 3, -gap, a);
            rect(1, 0.6, 0.25, "#cdad68");
          }
        }
      } else {
        plane(x, 0, -gap - thick, a, true);
        if (!left && spread) tile(7);
        else tile(left ? 0 : 1);
        if (left && unfold < 1) {
          g.save();
          rect(w - 3, h - 3, 11, "#ffffff00");
          g.clip();
          reflection(0, phase(0, 0.27));
          g.restore();
        }
      }
    }
    function panel(left: boolean) {
      const a = left ? angle : 0;
      if (cos(ry + a) < 0 && !spread) return;
      const x = ((left ? -1 : 1) * w) / 2,
        depth = lift * (inside ? 151 : 108) - gap;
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
        left ? 315 : 617,
        268,
        302,
        467,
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
      // A moving falloff along the fold gives the two planes depth.
      if (swivel > 0.001) {
        const seam = left ? w / 2 : -w / 2;
        const shade = g.createLinearGradient(
          seam,
          0,
          seam * (1 - 0.61 * swivel),
          0,
        );
        shade.addColorStop(0, "rgba(22,14,10," + 0.39 * swivel + ")");
        shade.addColorStop(1, "#16110c00");
        g.fillStyle = shade;
        g.fillRect(-w / 2, -h / 2, w, h);
      }
      reflection(x, inside ? phase(0, 0.405) : phase(0.427, 0.715));
      g.restore();
    }
    function glass() {
      panel(false);
      panel(true);
      // Cover subpixel gaps at the hinge with a continuous strip of the
      // original landscape while the screen is flat and facing the viewer.
      if (!inside && front && unfold === 1 && time < 0.943) {
        plane(0, 0, lift * (inside ? 151 : 108) + 0.58);
        g.save();
        g.globalAlpha *= 1 - phase(0.72, 0.943);
        g.drawImage(
          display,
          601,
          268,
          32,
          467,
          -4.28,
          -h / 2 + 2.3,
          8.56,
          h - 4.6,
        );
        g.beginPath();
        g.rect(-4.29, -h / 2 + 2.3, 8.58, h - 4.6);
        g.clip();
        reflection(0, inside ? phase(0, 0.405) : phase(0.427, 0.715));
        g.restore();
      }
    }
    g.resetTransform();
    g.clearRect(0, 0, canvas.width, canvas.height);
    // The outer-display half carries the second cell and the USB-C board.
    // The camera half houses the logic board, rear cameras and first cell.
    function cells(offset: number) {
      plane(-w / 2 + 12, -8 + offset, 39 * cellsOut);
      g.scale(1.18, 1.15);
      tile(3);
      plane(w / 2, offset, 39 * cellsOut);
      tile(3);
    }
    function circuits() {
      plane(w / 2, 0, 20 * boardsOut);
      tile(4);
      tile(5, 300);
      plane(-w + 7, 0, 18 * boardsOut);
      g.scale(0.52, 1.23);
      g.translate(-27, 13);
      tile(4);
    }
    function spine() {
      plane(0, 0, 0);
      rect(3.2, h - 4, 1, metal);
      for (const y of [-38, -28, 28, 38]) {
        plane(0, y, 1);
        rect(8, 3, 0.5, "#242326");
        rect(5, 0.55, 0.2, "#c19a67");
      }
    }
    function markers(list: [keyof Points, number, number, number][]) {
      if (time !== 1 || yaw || pitch) return;
      const anchors: Points = {};
      for (const [key, x, y, d] of list) {
        const [u, v] = point(x, y, d);
        anchors[key] = [
          Math.round((u * 10000) / canvas.width) / 100,
          Math.round((v * 10000) / canvas.height) / 100,
        ];
      }
      return anchors;
    }
    if (inside) {
      half(false);
      half(true);
      spine();
      if (front) {
        cells(3 * cellsOut);
        circuits();
        // Lift the inner glass clear, keeping the two cells and the
        // hinge in shot as the boards settle into their recesses.
        if (time < 0.55) {
          g.save();
          g.globalAlpha = 1 - phase(0.17, 0.54);
          glass();
          g.restore();
        }
      }
      return markers([
        ["battery", -37, 6, 0],
        ["lens", w / 2 - 28, -44, 0],
        ["board", 68, -11, 0],
        ["port", -w / 2, h / 2 - 3, 0],
      ]);
    }
    if (!spread) {
      half(false);
      if (unfold < 1) panel(false);
      plane(0, 0, 0);
      rect(2, h - 4, 1, metal);
      half(true);
      if (unfold < 1) panel(true);
      else glass();
      return;
    }

    const layers = [
      () => {
        plane(w / 2, 0, -97 * phase(0.643, 0.932));
        tile(1);
      },
      () => {
        plane(w / 2, 0, -51 * phase(0.695, 0.965));
        tile(6);
      },
      () => {
        half(false);
        half(true);
        spine();
      },
      circuits,
      () => cells(4 * spread),
      glass,
    ];
    if (!front) layers.reverse();
    for (const draw of layers) draw();
    return markers([
      ["screen", -29, -8, 108],
      ["battery", 30, 16, 39],
      ["board", 65, -18, 20],
      ["lens", w / 2 - 28, -44, -97],
      ["port", -w / 2, h / 2 - 1, 0],
    ]);
  };
}
