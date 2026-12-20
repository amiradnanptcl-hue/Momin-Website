import { type ScreenImage, screenImage } from "./display";
export { screenImage };
import { projection } from "./projection";
import { studioLights } from "../lighting";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { profile } from "./profiles";
import { device } from "./device";

export type Pose = "front" | "back" | "inside" | "exploded" | "port";
export type Spot =
  | "screen"
  | "lens"
  | "battery"
  | "board"
  | "port"
  | "sound"
  | "side"
  | "up"
  | "down"
  | "home"
  | "sensor"
  | "back";
export type Points = Partial<Record<Spot, number[]>>;
type Mat = T.Material;

// The stills, turntable textures and live scene all share these meshes.
function surface(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return new T.MeshBasicMaterial({ map: texture });
}
function display(hue: number) {
  return surface(512, 1080, (c) => {
    const bg = c.createLinearGradient(0, 0, 130, 1050);
    bg.addColorStop(0, "#080914");
    bg.addColorStop(0.4, "#050407");
    bg.addColorStop(1, "#171013");
    c.fillStyle = bg;
    c.fillRect(0, 0, 512, 1080);
    for (const [x, y, rot, r] of [
      [470, 154, 1.21, 377],
      [-74, 692, 0.51, 417],
      [440, 953, 0.6, 356],
      [-163, 1020, 2.6, 320],
    ]) {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.scale(1, 0.77);
      const fill = c.createRadialGradient(0, 0, 0, 0, 0, r);
      for (const [t, color] of [
        [0, "#020205"],
        [0.62, "#050408"],
        [0.81, "hsl(" + hue + ",68%,8%)"],
        [0.93, "hsl(" + hue + ",86%,27%)"],
        [0.988, "hsl(" + hue + ",99%,61%)"],
        [0.997, "hsl(" + hue + ",99%,86%)"],
        [1, "#fff1dd"],
      ] as const)
        fill.addColorStop(t, color);
      c.fillStyle = fill;
      c.beginPath();
      c.arc(0, 0, r, 0, Math.PI * 2);
      c.fill();
      for (let i = 0; i < 100; i++) {
        c.strokeStyle = "rgba(255,229,194," + 0.23 * Math.exp(-i / 27) + ")";
        c.lineWidth = 0.8;
        c.beginPath();
        c.arc(0, 0, r - i * 2, -1.2, 3.1);
        c.stroke();
      }
      c.restore();
    }
    const sheen = c.createLinearGradient(0, 0, 410, 1070);
    sheen.addColorStop(0, "#daeaff36");
    sheen.addColorStop(0.42, "#fff0");
    sheen.addColorStop(0.7, "#03040ab8");
    sheen.addColorStop(1, "#63677947");
    c.fillStyle = sheen;
    c.fillRect(0, 0, 512, 1080);
  });
}
export function hardware(name: string, image?: ScreenImage) {
  const d = device(name),
    { w, h, z, layout, finish, hue } = profile(name);
  const a = w / 2,
    b = h / 2,
    old = d.year < 2010,
    flat = (d.year >= 2020 && !d.home) || (d.year >= 2010 && d.top),
    round = d.home ? 9 : d.duo ? 13 : 14;
  const shelf = layout === "shelf" || layout === "air" || layout === "fold";
  const pro = layout === "pro" || layout === "shelf";
  const group = new T.Group();
  const layer = () => {
    const m = new T.Group();
    group.add(m);
    return m;
  };
  const shell = layer(),
    glass = layer(),
    panel = layer(),
    battery = layer(),
    board = layer(),
    eye = layer(),
    coil = layer();
  const mat = (color: number, metalness = 0.5, roughness = 0.31) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const dark = mat(0x0c0d10, 0.26, 0.42),
    seal = mat(0x020305, 0.12, 0.38),
    ti = mat(finish, 0.76, 0.27),
    silk = mat(finish, 0.24, 0.45),
    steel = mat(0xc7c5c0, 0.84, 0.21),
    polish = mat(0xdcd8d2, 0.96, 0.125),
    alu = mat(0x77767a, 0.8, 0.32),
    graphite = mat(0x26252b, 0.52, 0.39),
    pcb = mat(0x111614, 0.26, 0.45),
    gold = mat(0xf3b655, 0.69, 0.255),
    cu = mat(0xdc662a, 0.63, 0.26),
    ink = mat(0x18181c, 0.74, 0.17),
    lens = mat(0x101128, 0.63, 0.11),
    blue = mat(0x233c75, 0.59, 0.13);
  // Anodised metal grain and the broad softbox reflection in the back glass.
  const brushed = surface(384, 768, (c) => {
    const fill = c.createLinearGradient(44, 0, 300, 730);
    for (const [stop, col] of [
      [0, "#f6f6f6"],
      [0.21, "#b3b5c0"],
      [0.45, "#777980"],
      [0.48, "#80818a"],
      [0.79, "#cecece"],
      [1, "#a6a8af"],
    ] as const)
      fill.addColorStop(stop, col);
    c.fillStyle = fill;
    c.fillRect(0, 0, 384, 768);
    let seed = 91237;
    for (let i = 0; i < 30000; i++) {
      seed = (seed * 16807) % 2147483647;
      c.fillStyle = seed % 2 === 0 ? "#fff2" : "#0002";
      c.fillRect(seed % 384, Math.floor(seed / 384) % 768, 1.5, 0.6);
    }
  });
  silk.map = brushed.map;
  const list = new Map<T.Group, Map<Mat, T.BufferGeometry[]>>();
  function put(
    g: T.Group,
    geo: T.BufferGeometry,
    m: Mat,
    x: number,
    y: number,
    k: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    if (geo.index) {
      const orig = geo;
      geo = geo.toNonIndexed();
      orig.dispose();
    }
    if (rx) geo.rotateX(rx);
    if (ry) geo.rotateY(ry);
    if (rz) geo.rotateZ(rz);
    geo.translate(x, y, k);
    if (!list.has(g)) list.set(g, new Map());
    const items = list.get(g)!;
    if (!items.has(m)) items.set(m, []);
    items.get(m)!.push(geo);
  }
  function contour(W: number, H: number, r: number) {
    const x = W * 0.5,
      y = H * 0.5,
      p = new T.Shape();
    r = Math.min(r, x, y);
    p.moveTo(-x + r, -y);
    p.lineTo(x - r, -y);
    p.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false);
    p.lineTo(x, y - r);
    p.absarc(x - r, y - r, r, 0, Math.PI / 2, false);
    p.lineTo(-x + r, y);
    p.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false);
    p.lineTo(-x, -y + r);
    p.absarc(-x + r, -y + r, r, Math.PI, 1.5 * Math.PI, false);
    p.closePath();
    return p;
  }
  function slab(
    g: T.Group,
    m: Mat,
    W: number,
    H: number,
    t: number,
    r: number,
    x: number,
    y: number,
    k: number,
    edge = 0.06,
    rx = 0,
    ry = 0,
  ) {
    const v = Math.min(r * 0.69, t * 0.46, edge);
    const geo = !r
      ? new T.BoxGeometry(W, H, t)
      : new T.ExtrudeGeometry(contour(W - v * 2, H - v * 2, r - v), {
          bevelEnabled: v > 0,
          bevelSize: v,
          bevelThickness: v,
          depth: t - 2 * v,
          bevelSegments: v > 0.36 ? 5 : 1,
          curveSegments: r > 7 ? 9 : 3,
        }).center();
    put(g, geo, m, x, y, k, rx, ry);
  }
  function face(
    g: T.Group,
    m: Mat,
    W: number,
    H: number,
    r: number,
    x: number,
    y: number,
    k: number,
  ) {
    const geo = new T.ShapeGeometry(contour(W, H, r), 12);
    const uv = geo.getAttribute("uv");
    for (let i = 0; i < uv.count; i++)
      uv.setXY(i, uv.getX(i) / W + 0.5, uv.getY(i) / H + 0.5);
    put(g, geo, m, x, y, k);
  }
  function disc(
    g: T.Group,
    m: Mat,
    r: number,
    depth: number,
    x: number,
    y: number,
    k: number,
    rx = 0,
  ) {
    const geo = new T.CylinderGeometry(r, r, depth, r >= 3 ? 56 : 16).rotateX(
      Math.PI / 2,
    );
    put(g, geo, m, x, y, k, rx);
  }
  function ring(
    g: T.Group,
    m: Mat,
    r: number,
    t: number,
    x: number,
    y: number,
    k: number,
  ) {
    put(g, new T.TorusGeometry(r, t, 6, r > 3 ? 60 : 16), m, x, y, k);
  }
  const pins: Partial<Record<Spot, [T.Group, number, number, number]>> = {};
  const hs = z * 0.5 - 0.6;
  slab(shell, ti, w, h, hs * 2, round, 0, 0, 0, flat ? 0.76 : 2.8);
  slab(shell, polish, w - 1.18, h - 1.18, 0.29, round - 0.7, 0, 0, hs - 0.12);
  slab(shell, dark, w - 2, h - 2, 0.42, round - 1, 0, 0, hs - 0.05);
  slab(shell, alu, w - 3.6, h - 3.6, 0.34, round - 1.7, 0, 0, hs + 0.08);
  slab(shell, graphite, w - 5.2, h - 5.2, 0.36, round - 2.1, 0, 0, hs + 0.16);
  for (const side of [-1, 1]) {
    for (const y of [b - 19, 19 - b])
      slab(shell, graphite, 0.14, 1.37, hs * 1.69, 0, a * side, y, 0);
    for (let j = 0; j < 8; j++) {
      const y = (j / 7 - 0.5) * (h - 30),
        x = side * (a - 3.1);
      disc(shell, dark, 1.14, 0.14, x, y, hs + 0.42);
      disc(shell, steel, 0.84, 0.21, x, y, hs + 0.52);
      slab(shell, dark, 1.2, 0.22, 0.07, 0, x, y, hs + 0.64);
    }
  }
  if (d.duo) slab(shell, polish, 3.6, h - 8, 7.7, 1.64, a - 1.5, 0, 0, 0.88);
  const sy = b - (d.home ? 37 : 48),
    vy = b - (d.home ? 31 : 40);
  const sideButton = (x: number, y: number, length: number) => {
    slab(
      shell,
      ink,
      3.55,
      length + 1,
      0.42,
      1.77,
      x,
      y,
      0,
      0.12,
      0,
      Math.PI / 2,
    );
    slab(
      shell,
      ti,
      2.94,
      length,
      0.9,
      1.42,
      x + Math.sign(x) * 0.35,
      y,
      0,
      0.28,
      0,
      Math.PI / 2,
    );
  };
  if (d.top) {
    slab(
      shell,
      ti,
      12,
      3,
      0.95,
      1.4,
      -a * 0.47,
      b + 0.22,
      0,
      0.22,
      Math.PI / 2,
    );
    pins.side = [shell, -a * 0.47, b, 0];
  } else {
    sideButton(-a, sy, 16);
    pins.side = [shell, -a, sy, 0];
  }
  if (d.duo) {
    for (const [i, key] of (["up", "down"] as const).entries()) {
      const x = -a * 0.47 + 13 * i;
      slab(shell, ti, 10, 3, 0.97, 1.4, x, b, 0, 0.22, Math.PI / 2);
      pins[key] = [shell, x, b, 0];
    }
  } else {
    for (const [y, len] of [
      [vy, 12],
      [vy - 16, 12],
      [vy + 16, 7],
    ])
      sideButton(a, y, len);
    pins.up = [shell, a, vy, 0];
    pins.down = [shell, a, vy - 16, 0];
  }
  if (d.year >= 2024 && !d.name.endsWith("e")) sideButton(-a, 25 - b, 16);
  const dock = d.port === "USB-C" ? 9.47 : d.port === "Lightning" ? 7.6 : 23;
  const dh = d.port === "USB-C" ? 3.45 : d.port === "Lightning" ? 2.66 : 3.6;
  for (const [i, m] of [polish, alu, seal].entries())
    slab(
      shell,
      m,
      dock + 0.88 - i * 0.47,
      dh + 0.85 - 0.42 * i,
      0.14,
      dh * 0.48,
      0,
      -b - 0.065 - 0.09 * i,
      0,
      0.01,
      Math.PI / 2,
    );
  if (d.port !== "Lightning")
    slab(
      shell,
      alu,
      dock - 2,
      0.58,
      0.12,
      0.24,
      0,
      -b - 0.36,
      0,
      0,
      Math.PI / 2,
    );
  for (const dir of [-1, 1]) {
    const x0 = dock / 2 + 3.3;
    disc(shell, ink, 0.94, 0.16, dir * x0, -b - 0.05, 0, Math.PI / 2);
    disc(shell, polish, 0.62, 0.18, dir * x0, -b - 0.1, 0, Math.PI / 2);
    for (let i = 0; i < (d.port === "30-pin" ? 3 : dir < 0 ? 6 : 4); i++) {
      const x = dir * (x0 + 3.6 + 2.23 * i);
      disc(shell, polish, 0.92, 0.17, x, -b - 0.08, 0, Math.PI / 2);
      disc(shell, seal, 0.76, 0.21, x, -b - 0.13, 0, Math.PI / 2);
    }
  }
  pins.port = [shell, 0, -b, 0];
  pins.sound = [shell, -a * 0.53, -b, 0];
  // Removable display and period-specific sensor cutouts.
  const border = d.home
    ? 4.1
    : d.year < 2020
      ? 3.6
      : pro && d.year >= 2023
        ? 1.95
        : 2.65;
  const sw = w - 2 * border,
    sh = h - (d.home ? 35 : 2 * border);
  slab(panel, ink, w - 0.72, h - 0.72, 1.38, round - 0.38, 0, 0, 0, 0.34);
  slab(panel, seal, w - 1.62, h - 1.62, 0.22, round - 0.72, 0, 0, 0.67);
  const wallpaper = image
    ? surface(image.region[2], image.region[3], (ctx) => {
        const [x, y, width, height] = image.region;
        ctx.drawImage(image.img, x, y, width, height, 0, 0, width, height);
      })
    : display(hue);
  face(panel, wallpaper, sw, sh, d.home ? 0.4 : round - border, 0, 0, 0.81);
  if (d.home) {
    disc(panel, polish, 5.48, 0.28, 0, 8.9 - b, 0.82);
    disc(panel, ink, 5.05, 0.34, 0, 8.9 - b, 0.9);
    if (!d.touch) slab(panel, alu, 3.4, 3.4, 0.1, 0.42, 0, 8.9 - b, 1.1);
    slab(panel, graphite, 11, 1.6, 0.3, 0.75, 0, b - 9, 0.86);
    if (!old) disc(panel, lens, 1.25, 0.24, -10, b - 9, 0.86);
    pins.home = [panel, 0, 8.9 - b, 1];
    pins.sensor = [panel, 0, b - 9, 1];
  } else if (image) {
    pins.sensor = [
      panel,
      d.duo ? a - 7.6 : 0,
      b - border - (d.island || d.duo ? 5 : 2),
      1,
    ];
  } else {
    const wide = d.island ? 20 : d.year >= 2021 ? 27 : 34;
    const y = b - border - (d.island ? 5 : 2);
    slab(panel, seal, wide, 5.9, 0.23, 2.93, 0, y, 0.87);
    disc(panel, lens, 1.75, 0.26, wide / 2 - 3, y, 0.91);
    disc(panel, blue, 0.65, 0.28, wide / 2 - 3, y, 0.96);
    if (!d.island) slab(panel, dark, 8, 1.12, 0.25, 0.5, 0, y, 0.97);
    slab(panel, steel, 15, 0.65, 0.13, 0.3, 0, 4.8 - b, 0.82);
    pins.sensor = [panel, 0, y, 1];
  }
  pins.screen = [panel, 0, 3, 1];
  // Rear glass and lenses, separated from the optical modules.
  slab(glass, ti, w - 1.24, h - 1.24, 0.96, round - 0.55, 0, 0, 0, 0.28);
  face(glass, silk, w - 1.88, h - 1.88, round - 0.89, 0, 0, 0.67);
  pins.back = [glass, 0, 0, 1];
  if (layout === "shelf")
    slab(glass, mat(finish, 0.42, 0.49), w - 11, h - 57, 0.3, 9, 0, -22, 0.7);
  if (d.top && d.year > 2011 && d.name !== "iPhone 5c") {
    for (const dir of [-1, 1])
      slab(glass, ink, w - 3.6, 14, 0.3, 5, 0, dir * (b - 8.2), 0.64);
  }
  const fruit = new T.Shape();
  fruit.moveTo(0, 5.76);
  fruit.bezierCurveTo(-2.36, 6.68, -4.97, 7.65, -7.25, 4.19);
  fruit.bezierCurveTo(-9.72, 0.21, -6.45, -6.81, -3.97, -8.15);
  fruit.bezierCurveTo(-2.87, -8.85, -1.41, -7.67, -0.05, -7.67);
  fruit.bezierCurveTo(1.89, -7.67, 2.68, -9.15, 4.56, -7.68);
  fruit.bezierCurveTo(5.76, -6.56, 7.19, -4.64, 7.58, -3.21);
  fruit.bezierCurveTo(4.14, -1.74, 3.69, 2.86, 6.99, 4.84);
  fruit.bezierCurveTo(5.45, 6.96, 3.17, 7.27, 0, 5.76);
  const leaf = new T.Shape();
  leaf.moveTo(0, 6.74);
  leaf.bezierCurveTo(-0.06, 8.9, 1.87, 11.04, 3.91, 11.23);
  leaf.bezierCurveTo(4.02, 9.12, 2.14, 6.71, 0, 6.74);
  put(
    glass,
    new T.ShapeGeometry([fruit, leaf], 10),
    mat(0x737074, 0.87, 0.21),
    0,
    shelf ? -12 : d.year < 2019 ? b * 0.35 : 0,
    1.07,
  );
  const radius = pro
    ? d.year >= 2022
      ? 7.84
      : 6.67
    : d.year >= 2021
      ? 7.1
      : d.year >= 2019
        ? 6.28
        : d.year >= 2016
          ? 4.45
          : 3.32;
  const spacing = radius * 2 + 2.11;
  const dx = radius + 5.92,
    dy = radius + (shelf ? 6.6 : 5.6);
  const cx = -a + dx,
    cy = b - dy;
  const pair = layout === "pair" || layout === "stack" || layout === "pill";
  const cams = [[cx, cy]];
  if (pair || pro) cams.push([cx, cy - spacing]);
  if (pro) cams.push([cx + spacing * 0.91, cy - spacing * 0.5]);
  if (layout === "diagonal")
    cams.push([cx + spacing * 0.9, cy - spacing * 0.91]);
  if (layout === "wide" || d.duo) cams.push([cx + spacing, cy]);
  const baseW = d.duo
    ? 51
    : shelf
      ? w - 8
      : pro || layout === "stack" || layout === "diagonal"
        ? spacing + radius * 2 + 5
        : layout === "wide"
          ? spacing + 2 * radius + 3
          : 2 * radius + 4;
  const baseH =
    layout === "air" || d.duo
      ? 24
      : layout === "wide" || cams.length === 1
        ? radius * 2 + 4
        : spacing + radius * 2 + 5;
  if (cams.length > 1 || shelf) {
    slab(
      glass,
      ti,
      baseW,
      baseH,
      1.77,
      Math.min(10, baseH * 0.48),
      d.duo ? 4 - a + baseW / 2 : shelf ? 0 : cx - radius - 2 + baseW * 0.5,
      cy + radius + 2.4 - baseH * 0.5,
      1.55,
      0.58,
    );
  }
  for (const [i, [x, y]] of cams.entries()) {
    const k = shelf || cams.length > 1 ? 2.45 : 1;
    for (const [r, dep, mt, z1] of [
      [radius + 0.56, 1.68, ti, 0.65],
      [radius + 0.21, 0.36, polish, 1.57],
      [radius, 0.37, ink, 1.79],
      [radius - 0.49, 0.24, seal, 1.97],
      [radius * 0.57, 0.13, lens, 2.09],
      [radius * 0.42, 0.16, seal, 2.15],
      [radius * 0.26, 0.14, blue, 2.22],
      [radius * 0.19, 0.14, lens, 2.3],
    ] as const)
      disc(glass, mt, r, dep, x, y, k + z1);
    ring(glass, polish, radius - 0.22, 0.12, x, y, k + 2);
    ring(glass, blue, radius * 0.51, 0.11, x, y, k + 2.18);
    disc(glass, steel, 0.44, 0.12, x + 0.8, y + 1, k + 2.36);
    ring(glass, alu, radius * 0.32, 0.1, x, y, k + 2.3);
    disc(glass, blue, radius * 0.21, 0.18, x - 0.6, y - 0.54, k + 2.36);
    disc(glass, seal, radius * 0.159, 0.19, x - 0.6, y - 0.54, k + 2.38);
    disc(glass, steel, radius * 0.048, 0.23, x - 1, y - 0.77, k + 2.45);
    const E = radius * 2 + 2;
    slab(eye, alu, E, E, 0.8, 2, x, y, 0.1);
    slab(eye, graphite, E - 0.68, E - 0.68, 0.77, 1.7, x, y, 0.65);
    disc(eye, ink, radius - 0.5, 1.06, x, y, 1.45);
    disc(eye, lens, radius * 0.77, 0.4, x, y, 2.05);
    ring(eye, alu, radius - 0.65, 0.25, x, y, 2.13);
    ring(eye, blue, radius * 0.5, 0.16, x, y, 2.29);
    disc(eye, seal, radius * 0.44, 0.29, x, y, 2.33);
    disc(eye, blue, radius * 0.2, 0.29, x, y, 2.5);
    if (i === 0) pins.lens = [glass, x, y, k + 2.5];
  }
  if (!old) {
    const x = d.duo
        ? cx + 2 * spacing
        : shelf
          ? a - 12
          : layout === "wide"
            ? cx + 2 * spacing
            : cx + spacing * 0.96,
      y = layout === "diagonal" ? cy : pro ? cy + 4 : cy;
    disc(glass, polish, 3.2, 1, x, y, 2.42);
    disc(glass, mat(0xffe4c9, 0.08, 0.38), 2.86, 0.8, x, y, 2.62);
    if (pro && d.year >= 2020)
      disc(glass, ink, 3.15, 0.56, x, cy - spacing - 3, 2.62);
  }
  // Component families. These views teach location, not a disassembly sequence.
  const cellWidth = d.duo ? w * 0.65 : layout === "air" ? w * 0.82 : w * 0.592;
  const cellHeight = d.duo
    ? h * 0.56
    : h * (d.home ? 0.65 : layout === "air" ? 0.65 : 0.563);
  const cellX = -a + cellWidth * 0.5 + 5,
    cellY = d.home ? -4 : -10;
  const compact = d.duo || layout === "air" || layout === "shelf";
  const bx = a - w * (layout === "air" ? 0.31 : 0.161) - 1,
    by = compact ? b - (layout === "air" ? 16 : 28) : 4,
    bw = (layout === "air" ? 0.48 : 0.218) * w,
    bh = compact ? (layout === "air" ? 19 : 44) : 0.66 * h;
  const base = hs + 0.55;
  const tray = layer();
  // Flex cables, shields, retaining screws and test pads.
  for (let j = 0; j < 13; j++) {
    const x = (j % 2 ? 1 : -1) * (a - 5.35),
      y = (j / 13 - 0.5) * (h - 24);
    slab(tray, alu, 2.1, 5, 0.51, 0.6, x, y, base + 0.23);
    disc(tray, ink, 0.89, 0.17, x, y, base + 0.54);
    disc(tray, steel, 0.59, 0.21, x, y, base + 0.61);
  }
  for (const sign of [-1, 1]) {
    slab(tray, ink, w * 0.28, 6, 1.5, 1.4, sign * 12, b - 6.2, base + 1);
    slab(tray, alu, w * 0.17, 4, 0.22, 0.3, sign * 12, b - 6, base + 1.89);
  }
  for (let j = 0; j < 11; j++) {
    const x = -a + 9 + j * 3.1;
    slab(tray, j % 3 ? ink : alu, 2.88, 6, 0.77, 0.26, x, 20 - b, base + 1);
    disc(tray, gold, 0.33, 0.3, x, 21 - b, base + 1.45);
  }
  for (let j = 0; j < 3; j++) {
    const y = b - 16 - j * 9;
    slab(tray, dark, w * 0.24, 6, 0.87, 0.27, a - 17, y, base + 0.4);
    for (let i = 0; i < 12; i++)
      slab(tray, gold, 0.34, 3, 0.28, 0.07, a - 23 + i * 0.88, y, base + 0.99);
  }
  for (let i = 0; i < 2; i++) {
    const y = cellY + cellHeight / 2 - 9 - i * 14;
    slab(battery, ink, 8, 6, 0.5, 0.65, cellX + cellWidth / 2 + 2, y, 1);
    slab(battery, alu, 3, 7, 0.7, 0.51, cellX + cellWidth / 2 + 5, y, 1.41);
  }

  slab(battery, dark, cellWidth, cellHeight, 2.31, 2.34, cellX, cellY, 0, 0.72);
  slab(
    battery,
    alu,
    cellWidth - 0.85,
    cellHeight - 0.8,
    0.15,
    2.11,
    cellX,
    cellY,
    1.15,
  );
  const foil = surface(400, 820, (c) => {
    const fill = c.createLinearGradient(0, 0, 480, 720);
    const silver = d.duo || layout === "air" || d.name === "iPhone 16 Pro";
    for (const [x, col] of (silver
      ? [
          [0, "#aaa599"],
          [0.42, "#eeeae3"],
          [0.62, "#b1aea9"],
          [1, "#807d7b"],
        ]
      : [
          [0, "#434347"],
          [0.42, "#222226"],
          [0.62, "#2f2e30"],
          [1, "#121215"],
        ]) as [number, string][])
      fill.addColorStop(x, col);
    c.fillStyle = fill;
    c.fillRect(0, 0, 400, 820);
    for (let i = 0; i < 820; i++) {
      c.fillStyle = i % 3 ? "#ffffff05" : "#00000009";
      c.fillRect(0, i, 400, 1);
    }
    c.fillStyle = silver ? "#535251" : "#a7a5a4";
    c.textAlign = "center";
    c.font = "bold 34px Arial";
    c.fillText("Li-ion", 200, 350);
    c.font = "80px sans-serif";
    c.fillText("♲", 200, 452);
    for (let i = 0; i < 4; i++) {
      c.fillRect(100, 506 + i * 11, 200 - i * 14, 3);
    }
    for (let i = 0; i < 113; i++) {
      c.fillRect(75 + 2 * i, 705, i % 5 === 2 ? 2 : 1, 24);
    }
  });
  face(
    battery,
    foil,
    cellWidth - 1.3,
    cellHeight - 1.38,
    1.8,
    cellX,
    cellY,
    1.26,
  );
  if (pro && !d.duo)
    slab(
      battery,
      dark,
      w * 0.23,
      11,
      2,
      1.65,
      bx,
      cellY - cellHeight / 2 + 5.5,
      0,
      0.61,
    );
  pins.battery = [battery, cellX, cellY, 1.4];
  slab(board, pcb, bw, bh, 1.14, 1.7, bx, by, 0);
  const substrate = surface(240, 1450, (c) => {
    c.fillStyle = "#131516";
    c.fillRect(0, 0, 240, 1450);
    let seed = d.entry!.docs[0];
    function random() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    for (let i = 0; i < 380; i++) {
      const x = random() * 240,
        y = random() * 1450;
      c.strokeStyle = random() > 0.5 ? "#85512d" : "#cfa776";
      c.lineWidth = 0.9;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + 12, y - 12);
      c.lineTo(x + 12, y - 50);
      c.stroke();
    }
    for (let i = 0; i < 1700; i++) {
      const x = Math.floor(random() * 20) * 12,
        y = Math.floor(random() * 96) * 15;
      c.fillStyle = "#050509";
      c.fillRect(x, y, 10, 12);
      c.fillStyle = random() > 0.52 ? "#ebbd72" : "#bcb4ad";
      c.fillRect(x + 1, y + 2, 8, 3);
      c.fillRect(x + 1, y + 8, 8, 3);
    }
  });
  face(board, substrate, bw - 0.2, bh - 0.2, 1.4, bx, by, 0.6);
  for (let j = 0; j < 8; j++) {
    const y = by + bh * (0.426 - j * 0.119);
    slab(
      board,
      j % 3 === 0 ? alu : dark,
      bw * 0.78,
      bh * 0.092,
      0.74,
      0.44,
      bx,
      y,
      1.04,
    );
    slab(
      board,
      j % 3 === 0 ? steel : graphite,
      bw * 0.65,
      bh * 0.078,
      0.24,
      0.45,
      bx,
      y,
      1.5,
    );
    for (const s of [-1, 1]) {
      disc(board, gold, 0.67, 0.27, bx + s * bw * 0.41, y + bh * 0.05, 0.79);
      disc(board, dark, 0.35, 0.38, bx + s * bw * 0.41, y + bh * 0.05, 0.87);
    }
  }
  pins.board = [board, bx, by + 6, 1.6];
  if (d.qi) {
    disc(coil, dark, a * 0.738, 0.49, 0, -10, 0);
    for (let i = 0; i < 16; i++)
      ring(coil, i % 4 ? cu : gold, a * 0.69 - i * 0.49, 0.215, 0, -10, 0.33);
    slab(coil, graphite, w * 0.09, 12, 0.36, 1, 0, -a - 7, 0);
  }
  for (const sign of [-1, 1]) {
    const x = sign * w * 0.218;
    slab(tray, dark, w * 0.37, 12, 1.43, 2.8, x, 11 - b, base + 1);
    slab(tray, graphite, w * 0.31, 9, 0.5, 2, x, 11 - b, base + 1.85);
    for (let i = 0; i < 6; i++)
      disc(tray, gold, 0.38, 0.11, x - 4 + i * 1.6, 13 - b, base + 2.21);
  }
  slab(tray, gold, dock + 1, 6, 0.92, 0.6, 0, 5 - b, base + 1.52);
  slab(tray, steel, dock, 6, 1.14, 0.5, 0, 5 - b, base + 1.55);
  const cover = layer();
  slab(cover, ti, w - 0.14, h - 0.14, 1.32, round, 0, 0, hs + 0.12, 0.36);
  for (const [g, m] of list)
    for (const [material, geos] of m) {
      const mesh = new T.Mesh(mergeGeometries(geos), material);
      g.add(mesh);
      for (const geo of geos) geo.dispose();
    }
  return {
    group,
    tray,
    cover,
    shell,
    glass,
    panel,
    battery,
    board,
    coil,
    eye,
    pins,
    base,
    w,
    h,
    z,
  };
}
export function createStudio(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 1300);
  camera.position.z = 600;
  const environment = studioLights();
  scene.environment = environment;
  scene.environmentIntensity = 0.72;
  function light(
    color: number,
    power: number,
    x: number,
    y: number,
    z: number,
  ) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xfff6e7, 2.14, 3, 4, 5);
  light(0xff6324, 3.32, -5, 1, -4);
  light(0xafc9ff, 1.34, -4, 3, 2);
  light(0xffc995, 1, 1, -4, 1);
  return { renderer, camera, scene, environment };
}
export function makeRig(
  canvas: HTMLCanvasElement,
  name: string,
  image?: ScreenImage,
  shared?: ReturnType<typeof createStudio>,
) {
  const { renderer, camera, scene, environment } =
    shared ?? createStudio(canvas);
  const rig = hardware(name, image);
  const { group, glass, panel, battery, board, coil, eye, base, w, h, z } = rig;
  scene.add(group);
  // Keep the projection shared by photo fallbacks, tap targets and the 3D canvas.
  function render(pose: Pose, yaw = 0, pitch = 0) {
    const { rx, ry, rz, sy, sx, open, inside } = projection(
      pose,
      w,
      h,
      yaw,
      pitch,
    );
    Object.assign(camera, {
      top: sy / 2,
      bottom: -sy / 2,
      left: -sx / 2,
      right: sx / 2,
    });
    camera.updateProjectionMatrix();
    group.rotation.set(rx, ry, rz, "ZXY");
    glass.visible = !inside;
    rig.cover.visible = !(inside || open);
    rig.tray.visible = inside || open;
    // Pull the component tray below the rear cover while the case is closed.
    rig.shell.position.z = inside || open ? 0 : -0.15;

    coil.visible = open;
    for (const group of [eye, battery, board]) group.visible = inside || open;
    panel.rotation.y = open ? 0 : Math.PI;
    panel.position.set(0, 0, open ? -1.55 * w : -z * 0.5);
    glass.position.set(0, 0, open ? w * 1.63 : z / 2 + 0.23);
    battery.position.z = base + 1.4 + (open ? w * 0.17 : 0);
    board.position.z = base + 1.1 + (open ? w * 0.11 : 0);
    eye.position.z = base + 1.1 + (open ? w * 0.29 : 0);
    coil.position.z = base + 2.94 + (open ? w * 0.78 : 0);
    group.position.set(0, 0, 0);
    rig.shell.scale.z = open || inside ? 1 : 0.98;
    panel.position.x = open ? -0.04 * w : 0;
    panel.position.y = open ? -0.04 * h : 0;
    glass.position.y = open ? 0.052 * h : 0;
    // Offset the layers laterally in the diagram to keep connectors visible.
    battery.position.x = open ? -w * 0.45 : 0;
    board.position.x = open ? -w * 0.16 : 0;
    eye.position.x = open ? -w * 0.095 : 0;
    coil.position.x = open ? 0.02 * w : 0;
    if (pose === "port")
      group.position.copy(
        new T.Vector3(0, h * 0.425, 0).applyEuler(group.rotation),
      );

    renderer.render(scene, camera);
    const points: Points = {};
    for (const [key, [target, x, y, k]] of Object.entries(rig.pins)) {
      const source = inside && key === "lens" ? eye : target;
      const coord = source.localToWorld(new T.Vector3(x, y, k)).project(camera);
      points[key as Spot] = [
        Math.round((coord.x + 1) * 5000) / 100,
        Math.round((1 - coord.y) * 5000) / 100,
      ];
    }
    return points;
  }
  function dispose() {
    const mats = new Set<T.Material>();
    group.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        mats.add(obj.material);
      }
    });
    for (const mat of mats) {
      if ("map" in mat && mat.map instanceof T.Texture) mat.map.dispose();
      mat.dispose();
    }
    scene.remove(group);
    if (!shared) {
      environment.dispose();
      renderer.dispose();
    }
  }
  return { render, dispose };
}
