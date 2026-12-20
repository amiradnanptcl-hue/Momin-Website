import { profile } from "./profiles";
import { turnPath } from "./framing";
import { projection } from "./projection";
import type { Pose } from "./rig";

type Axis = [number, number, number];
const flip = ([x, y, z]: Axis): Axis => [-x, -y, -z];

// A low-power orthographic renderer. The screen, housing, components, sides
// and port are independently projected, including the back of each layer.
// A phone needs one small texture sheet, no WebGL context or video playback.
export async function makeTurntable(
  canvas: HTMLCanvasElement,
  name: string,
  id: number,
  home: boolean,
) {
  const img = new Image();
  img.decoding = "async";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(Error("Phone surfaces unavailable"));
    img.src = turnPath(id);
  });
  const ctx = canvas.getContext("2d");
  if (!ctx || img.naturalWidth !== 1152)
    throw Error("Phone surfaces unavailable");
  const { w, h, z, finish, layout } = profile(name);
  const duo =
    layout === "fold"
      ? await (await import("./duo")).loadDuo(canvas, img)
      : null;
  const metal = "#" + finish.toString(16).padStart(6, "0");
  const mm = (h * 1.04) / 512; // Matches the orthographic texture baker.
  const corner = home ? 9 : 14;

  // Soft reflections on the inner faces, visible from behind the open phone.
  function lining(a: string, b: string, c: string) {
    const fill = ctx!.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    fill.addColorStop(0, a);
    fill.addColorStop(0.37, b);
    fill.addColorStop(0.66, c);
    fill.addColorStop(1, a);
    return fill;
  }
  const graphite = lining("#131419", "#48494d", "#18191b");
  const alloy = lining("#675f59", "#c1bcb4", "#817d77");
  const frame = lining("#303033", metal, "#5d5750");

  function render(pose: Pose, yaw = 0, pitch = 0, opening = 1) {
    if (duo && pose === "inside") return duo(yaw, pitch, opening, true);
    if (duo && pose === "exploded") return duo(yaw, pitch, opening);
    // Sweep the folded device past a softbox. The two arcs favour opposite
    // rails, with a shorter focal move on the camera side. At rest this is
    // exactly the shared poster projection, including the pin coordinates.
    const shot = projection(pose, w, h, yaw, pitch);
    const { open, inside } = shot;
    const beauty = duo && opening < 1 && (pose === "front" || pose === "back");
    const t = beauty ? opening : 1;
    const glide = (1 - t) ** 3 * (1 + 3 * t);
    const bob = Math.sin(Math.PI * t) ** 2;
    const cover = pose === "front";
    const ry =
      shot.ry + (cover ? 0.98 : -1.7) * glide + (cover ? -0.44 : 0.13) * bob;
    const rx = shot.rx + (cover ? -0.32 : 0.5) * glide + 0.09 * bob;
    const rz =
      shot.rz + (cover ? 0.22 : 0.43) * glide + (cover ? 0.14 : -0.09) * bob;
    const sy = shot.sy + 12 * glide - 3 * bob;
    const cx = Math.cos(rx),
      cy = Math.cos(ry),
      cz = Math.cos(rz),
      sx = Math.sin(rx),
      syaw = Math.sin(ry),
      sz = Math.sin(rz);
    // Columns of the same ZXY rotation as the mesh renderer. Canvas Y points down.
    const X: Axis = [
      cz * cy - sz * sx * syaw,
      -sz * cy - cz * sx * syaw,
      -cx * syaw,
    ];
    const Y: Axis = [-sz * cx, -cz * cx, sx];
    const Z: Axis = [
      cz * syaw + sz * sx * cy,
      -sz * syaw + cz * sx * cy,
      cx * cy,
    ];
    const scale = canvas.height / sy,
      near = Z[2] > 0;
    const up = pose === "port" ? h * 0.425 : 0;
    const g = ctx!;
    g.resetTransform();
    g.clearRect(0, 0, canvas.width, canvas.height);

    // Transform a plane's local mm coordinates into screen pixels.
    function plane(x: number, y: number, depth: number, u = X, v = Y) {
      g.setTransform(
        u[0] * scale,
        u[1] * scale,
        -v[0] * scale,
        -v[1] * scale,
        canvas.width / 2 + scale * (X[0] * x + Y[0] * (y + up) + Z[0] * depth),
        canvas.height / 2 + scale * (X[1] * x + Y[1] * (y + up) + Z[1] * depth),
      );
    }
    function tile(index: number, dx = 0, dy = 0, width = 384, height = 512) {
      const px = (index % 3) * 384 + dx,
        py = Math.floor(index / 3) * 512 + dy;
      g.drawImage(
        img,
        px,
        py,
        width,
        height,
        (dx - 192) * mm,
        (dy - 256) * mm,
        width * mm,
        height * mm,
      );
    }
    // A closed rim built from stacked contours also covers edge-on angles.
    function rim(
      depth: number,
      thickness: number,
      y: number,
      x: number,
      color: string | CanvasGradient,
    ) {
      const n = Math.ceil(thickness * scale);
      const sign = near ? 1 : -1;
      for (let i = 0; i <= n; i++) {
        plane(x, y, depth + sign * thickness * (i / n - 0.5));
        g.fillStyle = i === n - 1 ? "#ccbda9" : color;
        g.beginPath();
        if (g.roundRect) g.roundRect(-w / 2, -h / 2, w, h, corner);
        else g.rect(-w / 2, -h / 2, w, h);
        g.fill();
      }
    }
    function chassis() {
      const thick = z - 1.2;
      rim(0, thick, 0, 0, frame);
      plane(0, 0, ((near ? 1 : -1) * thick) / 2, near ? X : flip(X));
      if (near) tile(2);
      else {
        g.globalAlpha = 0.34;
        tile(7);
        g.globalAlpha = 1;
      }
      // The short and long rails have their own model-specific portraits.
      const left = X[2] < 0;
      const cutY = corner * (1 - Math.abs(X[2]));
      const cutX = corner * (1 - Math.abs(Y[2]));
      plane(((left ? -1 : 1) * w) / 2, 0, 0, left ? Z : flip(Z), Y);
      g.drawImage(
        img,
        768 + (left ? 0 : 80),
        1280 - (h / 2 - cutY) / mm,
        80,
        (h - 2 * cutY) / mm,
        -40 * mm,
        -h / 2 + cutY,
        80 * mm,
        h - 2 * cutY,
      );
      const bottom = Y[2] < 0;
      plane(0, ((bottom ? -1 : 1) * h) / 2, 0, X, bottom ? Z : flip(Z));
      g.drawImage(
        img,
        960 - (w / 2 - cutX) / mm,
        512 + (bottom ? 352 : 432),
        (w - 2 * cutX) / mm,
        80,
        -w / 2 + cutX,
        -40 * mm,
        w - 2 * cutX,
        80 * mm,
      );
    }
    // Keep reflections attached to the glass as the phone rotates. The
    // lens positions are the optical centres in the Duo's 384 × 512 tile.
    function reflect(lenses: boolean) {
      if (!beauty) return;
      g.save();
      const x = (t * 2 - 1) * w * 1.32;
      g.beginPath();
      if (g.roundRect) g.roundRect(2 - w / 2, 2 - h / 2, w - 4, h - 4, 12);
      else g.rect(2 - w / 2, 2 - h / 2, w - 4, h - 4);
      g.clip();
      const beam = g.createLinearGradient(x - 23, -11, x + 23, 11);
      beam.addColorStop(0, "#fff0");
      beam.addColorStop(0.36, "#fff7ea12");
      beam.addColorStop(0.53, lenses ? "#fffefc66" : "#fffafa46");
      beam.addColorStop(0.62, "#d9eeff19");
      beam.addColorStop(1, "#fff0");
      g.fillStyle = beam;
      g.fillRect(-w / 2, -h / 2, w, h);
      if (lenses) {
        for (const [i, cx] of [-28, -12.5].entries()) {
          const light = Math.max(0, 1 - Math.abs(t - 0.36 - i * 0.125) * 6);
          if (!light) continue;
          const cy = -44;
          g.globalAlpha = light * light;
          g.strokeStyle = "#f5fbff";
          g.lineWidth = 0.56;
          g.beginPath();
          g.arc(cx, cy, 6.8, t * 7.6, t * 7.6 + 1.65);
          g.stroke();
          const glow = g.createRadialGradient(cx - 1.3, cy - 1.6, 0, cx, cy, 5);
          glow.addColorStop(0, "#cbf3ffdc");
          glow.addColorStop(0.26, "#729aff9e");
          glow.addColorStop(1, "#6991ff00");
          g.fillStyle = glow;
          g.fillRect(cx - 6, cy - 6, 12, 12);
        }
      }
      g.restore();
    }
    function screen() {
      const x = open ? -0.04 * w : 0,
        y = open ? -0.04 * h : 0,
        depth = open ? -1.55 * w : -z / 2;
      rim(depth, 1.4, y, x, graphite);
      if (near === open) {
        plane(x, y, depth + (open ? 0.81 : -0.81), open ? X : flip(X));
        tile(0);
        reflect(false);
      }
    }
    function back() {
      const y = open ? 0.052 * h : 0,
        depth = open ? 1.63 * w : z / 2 + 0.23;
      rim(depth, 1, y, 0, near ? metal : alloy);
      if (near) {
        plane(0, y, depth + 0.67);
        tile(1);
        reflect(true);
      }
    }
    function internals() {
      if (!inside && !open) return;
      const base = z / 2 - 0.05;
      const layers = [
        [4, -0.16, 1.1, 0.11],
        [3, -0.45, 1.4, 0.17],
        [5, -0.095, 1, 0.29],
        [6, 0.02, 2.94, 0.78],
      ];
      if (!near) layers.reverse();
      for (const [slot, x, offset, distance] of layers) {
        if (slot === 6 && !open) continue;
        plane(open ? w * x : 0, 0, base + offset + (open ? distance * w : 0));
        if (slot === 5) tile(5, 0, 0, 384, 300);
        else tile(slot);
      }
    }
    if (near) {
      if (open) screen();
      chassis();
      internals();
      if (!inside) back();
    } else {
      if (open) back();
      internals();
      chassis();
      screen();
    }
  }
  return {
    render,
    dispose: () => {
      img.removeAttribute("src");
    },
  };
}
