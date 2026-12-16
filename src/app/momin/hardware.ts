import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// A simplified Pro-size assembly in millimetres, seen from the display side.
export function makeHardware() {
  const root = new T.Group();
  const layer = () => {
    const g = new T.Group();
    root.add(g);
    return g;
  };
  const fittings = layer(),
    ribbons = layer(),
    frame = layer(),
    back = layer(),
    camera = layer(),
    battery = layer(),
    logic = layer(),
    port = layer(),
    display = layer(),
    coil = layer(),
    chip = layer(),
    radio = layer(),
    flash = layer();
  const mat = (color: number, metalness = 0, roughness = 0.38) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const Ti = mat(0xb3a999, 0.9, 0.285),
    steel = mat(0xd3d3d5, 0.86, 0.23),
    polish = mat(0xc2b6a6, 0.98, 0.115),
    glass = mat(0x14151c, 0.66, 0.09);
  const gold = mat(0xffb351, 0.86, 0.25),
    copper = mat(0xf27631, 0.77, 0.24),
    board = mat(0x181917, 0.32, 0.42);
  const graphite = mat(0x191b1d, 0.64, 0.36),
    alu = mat(0x767779, 0.8, 0.29),
    cell = mat(0x111315, 0.12, 0.55),
    dark = mat(0x0a0a0b, 0.1, 0.42),
    black = mat(0x020204, 0.1, 0.58),
    lens = mat(0x141831, 0.72, 0.08);
  const edge = mat(0x4e5056, 0.6, 0.32),
    violet = mat(0x273058, 0.5, 0.15);
  const mask = mat(0x111c19, 0.24, 0.47),
    ceramic = mat(0xbaa081, 0.28, 0.4),
    solder = mat(0xd9e0e5, 0.88, 0.19);
  const flex = mat(0x261b19, 0.4, 0.32),
    etched = mat(0xc08343, 0.66, 0.31),
    ribbon = mat(0x17181b, 0.27, 0.51),
    carbon = mat(0x0e1014, 0.26, 0.29);
  const coating = mat(0x03050c, 0.6, 0.105);
  const satin = mat(0xbab1a2, 0.35, 0.47);
  const surround = mat(0xa69d8d, 0.53, 0.33);
  const batches = new Map<T.Group, Map<T.Material, T.BufferGeometry[]>>();
  const put = (
    parent: T.Group,
    geo: T.BufferGeometry,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    if (geo.index) {
      const ni = geo.toNonIndexed();
      geo.dispose();
      geo = ni;
    }
    if (rx) geo.rotateX(rx);
    if (ry) geo.rotateY(ry);
    if (rz) geo.rotateZ(rz);
    geo.translate(x, y, z);
    if (!batches.has(parent)) batches.set(parent, new Map());
    const map = batches.get(parent)!;
    if (!map.has(m)) map.set(m, []);
    map.get(m)!.push(geo);
  };
  function trace(
    g: T.Group,
    m: T.Material,
    p: number[][],
    z: number,
    width = 0.14,
    depth = 0.1,
  ) {
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1],
        [x, y] = p[i];
      put(
        g,
        new T.BoxGeometry(
          Math.hypot(x - a, y - b) + width * 0.24,
          width,
          depth,
        ),
        m,
        (a + x) / 2,
        (b + y) / 2,
        z,
        0,
        0,
        Math.atan2(y - b, x - a),
      );
    }
  }
  function outline(
    g: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    r: number,
    t: number,
    d: number,
  ) {
    const shape = contour(w, h, r);
    shape.holes.push(contour(w - 2 * t, h - 2 * t, Math.max(0.03, r - t)));
    const geo = new T.ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: false,
      curveSegments: 6,
    }).center();
    put(g, geo, m, x, y, z);
  }
  function socket(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    n: number,
  ) {
    slab(g, carbon, w + 0.42, 2.04, 0.56, 0.27, x, y, z);
    outline(g, polish, x, y, z + 0.31, w, 1.87, 0.2, 0.16, 0.21);
    slab(g, dark, w - 0.42, 1.35, 0.14, 0.19, x, y, z + 0.35);
    slab(g, edge, w - 0.92, 0.53, 0.16, 0, x, y, z + 0.43);
    for (let j = 0; j < n; j++)
      for (const i of [-1, 1])
        slab(
          g,
          gold,
          0.14,
          0.48,
          0.14,
          0,
          x + (w - 1) * ((j + 0.5) / n - 0.5),
          y + 0.49 * i,
          z + 0.5,
        );
  }
  function contour(w: number, h: number, r: number) {
    const p = new T.Shape(),
      a = w / 2,
      b = h / 2;
    p.moveTo(a - r, b);
    p.lineTo(-a + r, b);
    p.quadraticCurveTo(-a, b, -a, b - r);
    p.lineTo(-a, -b + r);
    p.quadraticCurveTo(-a, -b, -a + r, -b);
    p.lineTo(a - r, -b);
    p.quadraticCurveTo(a, -b, a, -b + r);
    p.lineTo(a, b - r);
    p.quadraticCurveTo(a, b, a - r, b);
    p.closePath();
    return p;
  }
  function slab(
    g: T.Group,
    m: T.Material,
    w: number,
    h: number,
    t: number,
    r: number,
    x: number,
    y: number,
    z: number,
    b = 0.08,
    rx = 0,
    ry = 0,
  ) {
    b = Math.min(t * 0.4, r * 0.45, b);
    const geo =
      r === 0
        ? new T.BoxGeometry(w, h, t)
        : new T.ExtrudeGeometry(contour(w - 2 * b, h - 2 * b, r - b), {
            depth: t - 2 * b,
            bevelEnabled: b > 0,
            bevelSize: b,
            bevelThickness: b,
            bevelSegments: b > 0.22 ? 4 : 1,
            curveSegments: r > 6 ? 13 : 4,
          }).center();
    put(g, geo, m, x, y, z, rx, ry);
  }
  function disk(
    g: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    depth: number,
    rx = 0,
    ry = 0,
  ) {
    put(
      g,
      new T.CylinderGeometry(r, r, depth, r > 4 ? 48 : 16).rotateX(Math.PI / 2),
      m,
      x,
      y,
      z,
      rx,
      ry,
    );
  }
  function ring(
    g: T.Group,
    m: T.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    d: number,
  ) {
    put(g, new T.TorusGeometry(r, d, 6, r > 12 ? 84 : 40), m, x, y, z);
  }
  function screw(g: T.Group, x: number, y: number, z: number, r = 1) {
    disk(g, black, x, y, z, r * 1.2, 0.24);
    disk(g, steel, x, y, z + 0.18, r, 0.31);
    disk(g, graphite, x, y, z + 0.34, r * 0.68, 0.02);
    for (const a of [0.4, 1.97])
      put(
        g,
        new T.BoxGeometry(1.08 * r, 0.22 * r, 0.04),
        black,
        x,
        y,
        z + 0.36,
        0,
        0,
        a,
      );
  }
  function label(
    g: T.Group,
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    paint: (c: CanvasRenderingContext2D) => void,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = Math.round((768 * h) / w);
    const ctx = canvas.getContext("2d")!;
    paint(ctx);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const m = new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
    });
    put(g, new T.PlaneGeometry(w, h), m, x, y, z);
  }
  // Perimeter rail, rear glass and inlaid switch and antenna breaks.
  const rim = contour(70.5, 146, 12.6);
  rim.holes.push(contour(66.7, 142.2, 10.7));
  const rail = new T.ExtrudeGeometry(rim, {
    depth: 6.25,
    bevelSize: 0.34,
    bevelThickness: 0.34,
    curveSegments: 14,
    bevelSegments: 3,
  }).center();
  put(frame, rail, Ti, 0, 0, 0);
  slab(frame, graphite, 67.9, 143, 1.7, 11.7, 0, 0, -2.4, 0.35);
  slab(frame, dark, 66.8, 141, 0.35, 11.2, 0, 0, -1.39);
  slab(back, polish, 69.9, 145.6, 0.6, 12, 0, 0, -3.39, 0.18);
  slab(back, satin, 69.5, 145.1, 0.84, 12, 0, 0, -4, 0.28);
  slab(back, dark, 66, 141, 0.22, 11, 0, 0, -3.04);
  for (const side of [-1, 1]) {
    for (const y of [-55, 55])
      slab(
        frame,
        edge,
        6.7,
        1.35,
        0.23,
        0.1,
        side * 35.58,
        y,
        0,
        0.04,
        0,
        Math.PI / 2,
      );
    for (const [y, length] of side === 1
      ? [[22, 17]]
      : [
          [47, 7],
          [32, 11],
          [17, 11],
        ]) {
      slab(
        frame,
        dark,
        3.45,
        length + 0.7,
        0.54,
        1.62,
        35.55 * side,
        y,
        0,
        0.15,
        0,
        Math.PI / 2,
      );
      slab(
        frame,
        Ti,
        3,
        length,
        0.95,
        1.41,
        35.91 * side,
        y,
        0,
        0.24,
        0,
        Math.PI / 2,
      );
    }
    for (let j = 0; j < (side < 0 ? 3 : 5); j++) {
      const x = side * (14 + j * 2.67);
      disk(frame, black, x, -73.33, 0, 0.91, 0.25, Math.PI / 2);
    }
    disk(frame, steel, side * 9.9, -73.38, 0, 0.85, 0.25, Math.PI / 2);
    disk(frame, dark, side * 9.9, -73.52, 0, 0.45, 0.1, Math.PI / 2);
    for (let j = -2; j <= 2; j++) screw(frame, side * 34.3, j * 27, 3.3, 0.58);
  }
  slab(frame, black, 11.8, 4.15, 0.32, 2, 0, -73.4, 0, 0.05, Math.PI / 2);
  // Brushed midplate, stepped adhesive channels and rear-glass interior.
  for (const [w, h, r, z, m] of [
    [69.1, 144.8, 12, 3.43, polish],
    [67.7, 143.1, 11.5, 3.28, black],
    [65.6, 139.5, 10.7, -0.985, edge],
  ] as const) {
    outline(frame, m, 0, 0, z, w, h, r, 0.36, 0.16);
  }
  slab(frame, alu, 62.9, 94, 0.19, 5.71, 0, -11, -1.1);
  slab(frame, graphite, 61.0, 92, 0.26, 5.33, 0, -11, -0.98);
  disk(frame, black, 0, -6, -0.82, 26.6, 0.28);
  disk(frame, carbon, 0, -6, -0.63, 24.92, 0.12);
  ring(frame, edge, 0, -6, -0.51, 25.16, 0.23);
  for (let q = -1; q < 2; q += 2) {
    slab(frame, dark, 5, 72, 0.28, 1, q * 24, -9, -0.5);
    for (let j = 0; j < 9; j++) {
      const y = -52 + j * 13.1;
      slab(frame, alu, 3, 6, 0.67, 0.39, q * 31.64, y, -0.38);
      slab(frame, black, 1.33, 3.5, 0.28, 0.23, q * 31.67, y, 0.01);
      if (j % 2 === 0) {
        disk(frame, steel, q * 31.8, y, 1.3, 1.11, 2.4);
        disk(frame, dark, q * 31.8, y, 2.61, 0.57, 0.26);
      }
    }
  }
  // Rear panel shielding and a stepped camera surround on its inward face.
  outline(back, steel, 0, 0, -2.9, 68.5, 144, 11.74, 0.48, 0.24);
  slab(back, carbon, 63.8, 135.7, 0.19, 10.8, 0, 0, -2.76);
  outline(back, alu, 12.3, 48.5, -2.41, 37.3, 37.8, 7.6, 1.05, 0.57);
  for (const [x, y] of [
    [21, 57],
    [21, 39.6],
    [4.5, 48.4],
  ]) {
    disk(back, black, x, y, -2.27, 8.3, 0.51);
    ring(back, polish, x, y, -1.96, 7.91, 0.24);
    disk(back, coating, x, y, -1.99, 6.4, 0.16);
    disk(back, lens, x, y, -1.86, 4.7, 0.19);
    disk(back, black, x, y, -1.73, 3.6, 0.17);
    for (let j = 0; j < 3; j++)
      ring(back, j === 1 ? edge : graphite, x, y, -1.83, 7.3 - j * 0.55, 0.13);
    ring(back, edge, x, y, -1.66, 4.7, 0.087);
    put(
      back,
      new T.SphereGeometry(1, 23, 10).scale(3.3, 3.3, 0.27),
      coating,
      x,
      y,
      -1.64,
    );
    disk(back, violet, x + 1.2, y - 0.6, -1.33, 0.87, 0.06);
    disk(back, steel, x - 1, y + 1.3, -1.31, 0.45, 0.06);
  }
  disk(back, edge, 4, 61, -2.35, 3.21, 0.85);
  disk(back, ceramic, 4, 61, -1.86, 2.73, 0.35);
  disk(back, graphite, 4, 35.81, -2.18, 3.21, 0.85);
  disk(back, glass, 4, 35.81, -1.71, 2.59, 0.42);
  ring(back, graphite, 0, -4, -2.34, 26.78, 0.34);
  ring(back, edge, 0, -4, -2.4, 23.34, 0.15);
  for (const k of [-1, 1]) {
    slab(back, edge, 2.45, 44, 0.2, 0.51, 29 * k, -21, -2.51);
    for (let j = 0; j < 4; j++)
      slab(back, graphite, 8, 0.57, 0.18, 0, 19 * k, -59 - j * 1.25, -2.51);
  }
  for (const [x, y] of [
    [-32, 50],
    [32, 29],
    [-32, -40],
    [32, -39],
    [-30, -60],
    [19, 67],
    [-22, 65],
  ]) {
    disk(fittings, graphite, x, y, 3.8, 0.49, 4.84);
    for (let i = 0; i < 5; i++)
      disk(fittings, polish, x, y, 1.86 + 0.51 * i, 0.57, 0.21);
    screw(fittings, x, y, 6.16, 0.95);
  }
  // Copper wireless charging coil is behind the cell.
  disk(coil, dark, 0, -4, -2.8, 26.85, 0.11);
  for (let i = 0; i < 15; i++)
    ring(coil, i % 4 ? copper : gold, 0, -4, -2.51, 16.5 + i * 0.58, 0.245);
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18;
    put(
      coil,
      new T.BoxGeometry(3.94, 2.55, 0.21),
      alu,
      26.45 * Math.cos(a),
      26.45 * Math.sin(a) - 4,
      -2.55,
      0,
      0,
      a + Math.PI / 2,
    );
  }
  slab(coil, copper, 7, 19, 0.23, 0.45, 0, -34, -2.55);
  slab(coil, edge, 5.8, 15.8, 0.21, 0.42, 0, -34, -2.39);
  disk(coil, carbon, 0, -4, -2.57, 16.2, 0.31);
  ring(coil, alu, 0, -4, -2.43, 15.97, 0.12);
  for (let i = 0; i < 10; i++) {
    const x = -0.9 + i * 0.25;
    trace(
      coil,
      etched,
      [
        [x, -18],
        [x, -34],
        [x + 4, -38],
        [x + 4, -44],
      ],
      -2.15,
      0.1,
      0.05,
    );
  }
  socket(coil, 4.3, -44, -1.99, 6.2, 13);
  for (let i = 0; i < 15; i++)
    ring(coil, i % 5 ? copper : gold, 0, -4, -3.04, 16.5 + i * 0.58, 0.232);
  // Stabilised camera barrels, nested lenses and flash diffuser.
  slab(back, surround, 38.6, 39.2, 3.55, 9, 12.5, 49, -5.3, 0.7);
  slab(back, satin, 37.35, 38.1, 0.55, 8.38, 12.5, 49, -7.13, 0.2);
  slab(camera, steel, 36, 36, 0.85, 5.5, 12.4, 48, -1.1);
  slab(camera, alu, 36.5, 36.62, 0.7, 6.2, 12.4, 48, -0.52);
  outline(camera, polish, 12.4, 48, 0.07, 36.6, 36.7, 6.13, 0.65, 0.48);
  for (const [x, y] of [
    [21, 57],
    [21, 39.6],
    [4.5, 48.4],
  ]) {
    slab(camera, graphite, 16.7, 16.7, 3.9, 3, x, y, 0.65, 0.42);
    for (const [rad, t, z, m] of [
      [7.96, 2.1, 2.4, black],
      [7.51, 0.8, 3.5, alu],
      [7.18, 0.44, 4, glass],
      [5.05, 0.2, 4.3, lens],
      [3.9, 0.05, 4.47, black],
      [2.5, 0.04, 4.51, violet],
    ] as const)
      disk(camera, m, x, y, z, rad, t);
    ring(camera, polish, x, y, 3.96, 7.32, 0.25);
    ring(camera, graphite, x, y, 4.31, 5.6, 0.11);
    // Individual multi-element optics. Convex caps catch the studio strips as the phone turns.
    for (const [g, sign, base] of [
      [camera, 1, 4.54],
      [back, -1, -9.88],
    ] as const) {
      disk(g, black, x, y, base, 5.17, 0.2);
      for (let i = 0; i < 5; i++)
        ring(
          g,
          i % 2 ? coating : edge,
          x,
          y,
          base + sign * (0.07 + 0.06 * i),
          5.03 - i * 0.295,
          0.072,
        );
      disk(g, lens, x, y, base + sign * 0.31, 3.62, 0.13);
      const cap = new T.SphereGeometry(1, 30, 12).scale(3.52, 3.52, 0.6);
      put(g, cap, coating, x, y, base + sign * 0.275);
      disk(g, black, x, y, base + sign * 0.877, 1.63, 0.06);
      ring(g, violet, x, y, base + sign * 0.913, 1.7, 0.078);
      for (const [dx, dy, rad] of [
        [-1.4, 0.9, 0.38],
        [1.83, -0.42, 0.63],
        [1.32, 1.5, 0.25],
      ]) {
        put(
          g,
          new T.SphereGeometry(1, 12, 6).scale(rad, rad * 0.71, 0.07),
          rad > 0.4 ? violet : steel,
          x + dx,
          y + dy,
          base + sign * 0.834,
        );
      }
    }
    for (let j = 0; j < 3; j++)
      ring(camera, j === 1 ? black : edge, x, y, 2.1 + j * 0.39, 7.96, 0.1);
    for (const [i, j] of [
      [-1, 1],
      [1, -1],
    ])
      screw(camera, x + 6.72 * i, y + 6.73 * j, 2.69, 0.66);

    disk(back, polish, x, y, -8, 8.22, 2);
    disk(back, glass, x, y, -9.1, 7.91, 0.54);
    disk(back, lens, x, y, -9.39, 5.1, 0.22);
    disk(back, black, x, y, -9.58, 3.37, 0.23);
    ring(back, steel, x, y, -9.42, 7.7, 0.14);
    for (let j = 0; j < 4; j++)
      ring(back, j % 2 ? graphite : polish, x, y, -7.76 - j * 0.37, 8.12, 0.16);
  }
  // Satin-glass back. Inlay faces outwards, on the device only.
  const inlay = mat(0x786f65, 0.76, 0.19);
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
    back,
    new T.ShapeGeometry([fruit, leaf], 18),
    inlay,
    0,
    -1.5,
    -4.438,
    0,
    Math.PI,
  );
  // Reflective lens gaskets, anti-reflective iris and stepped flash diffuser.
  for (const [x, y] of [
    [21, 57],
    [21, 39.6],
    [4.5, 48.4],
  ]) {
    ring(back, Ti, x, y, -9.52, 8.01, 0.19);
    ring(back, black, x, y, -9.58, 7.33, 0.37);
    disk(back, coating, x, y, -9.67, 6.93, 0.22);
    ring(back, lens, x, y, -9.84, 5.98, 0.13);
    for (let j = 0; j < 4; j++)
      ring(back, black, x, y, -9.85, 5.4 + j * 0.17, 0.064);
    const tint = mat(0x4c6292, 0.45, 0.16);
    put(
      back,
      new T.SphereGeometry(1, 16, 6).scale(0.66, 0.23, 0.085),
      tint,
      x - 1.71,
      y + 1.12,
      -10.72,
      0,
      0,
      -0.31,
    );
  }
  disk(back, steel, 3.9, 61, -7.54, 3.2, 0.57);
  disk(back, mat(0xffefd2, 0.04, 0.47), 3.9, 61, -7.89, 2.69, 0.21);
  for (let j = 0; j < 6; j++)
    ring(back, steel, 3.9, 61, -8.01, 0.6 + j * 0.33, 0.05);
  disk(back, black, -1.39, 39.88, -7.5, 0.65, 0.37);
  ring(back, Ti, -1.39, 39.88, -7.76, 0.7, 0.083);
  ring(back, graphite, 3.9, 35.55, -7.79, 3.34, 0.19);
  disk(back, lens, 3.9, 35.55, -7.83, 2.21, 0.18);
  disk(back, black, 3.9, 35.55, -7.54, 3.44, 0.57);
  for (const y of [32, 61]) screw(camera, -3.8, y, 1.3, 0.94);
  slab(frame, black, 27, 4.5, 3, 2, 0, 67.7, 0.56);
  for (const x of [-9, -2, 10]) {
    disk(frame, edge, x, 67.7, 2.3, 1.62, 0.46);
    disk(frame, lens, x, 67.7, 2.61, 1.23, 0.37);
  }
  for (const [x, y] of [
    [21, 57],
    [21, 39.6],
    [4.5, 48.4],
  ]) {
    disk(frame, graphite, x, y, -3.5, 8.79, 1.34);
    disk(frame, black, x, y, -4.37, 7.23, 0.76);
    disk(frame, lens, x, y, -4.91, 5.48, 0.58);
    ring(frame, Ti, x, y, -5.16, 5.2, 0.23);
  }
  for (let j = 0; j < 3; j++) {
    const yy = 37.33 + j * 7.51;
    slab(camera, black, 12, 4.66, 0.42, 0.3, -8, yy, -0.25);
    for (let k = 0; k < 11; k++)
      trace(
        camera,
        etched,
        [
          [-3, yy - 1.7 + k * 0.3],
          [-11, yy - 1.7 + k * 0.3],
        ],
        0.004,
        0.11,
        0.034,
      );
    socket(camera, -12, yy, 0.14, 5.77, 12);
  }
  // L-shaped battery, foil rim, safety print, connector and pull tab.
  function cellPouch() {
    const p = new T.Shape();
    p.moveTo(-8, 24.4);
    p.quadraticCurveTo(-8, 27.2, -5.2, 27.2);
    p.lineTo(27, 27.2);
    p.quadraticCurveTo(30.43, 27.2, 30.43, 24);
    p.lineTo(30.43, -51.9);
    p.quadraticCurveTo(30.43, -55.2, 27.23, -55.2);
    p.lineTo(-27.9, -55.2);
    p.quadraticCurveTo(-31.1, -55.2, -31.1, -52.1);
    p.lineTo(-31.1, -33);
    p.quadraticCurveTo(-31.1, -30, -28.1, -30);
    p.lineTo(-10.8, -30);
    p.quadraticCurveTo(-8, -30, -8, -27.2);
    p.closePath();
    return p;
  }
  const pouch = (b: number, depth: number) =>
    new T.ExtrudeGeometry(cellPouch(), {
      depth,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 4,
      curveSegments: 8,
    });
  put(battery, pouch(0.91, 2.86), cell, 0, 0, -0.56);
  put(battery, pouch(1.12, 0.52), black, 0, 0, 0.46);
  slab(battery, carbon, 58, 3, 0.43, 0.7, 0, -53.52, 3.26);
  slab(battery, graphite, 55, 0.21, 0.13, 0.1, 0, -52.2, 3.46);
  for (let i = 0; i < 42; i++)
    slab(battery, edge, 0.09, 1.92, 0.12, 0, -22 + i * 1.05, -53.74, 3.5);
  outline(battery, edge, 11.4, -10.5, 3.234, 36.66, 73.4, 2.2, 0.11, 0.043);
  for (const x of [-7.66, 30.06])
    slab(battery, graphite, 0.23, 50, 0.22, 0.08, x, -0.5, 3.12);
  slab(battery, black, 3.7, 14, 0.4, 0.27, -10.1, -28.29, 2.31);
  socket(battery, -12.34, -23.41, 3.5, 5.31, 11);
  slab(battery, copper, 6, 3, 0.39, 0.18, -10.8, -23.6, 2.79);
  slab(battery, alu, 4.2, 5, 0.6, 0.35, -12.9, -23.6, 3.12);
  label(battery, 30, 46, 11.5, -5, 3.48, (c) => {
    c.fillStyle = "#a2a4a6";
    c.textAlign = "center";
    c.font = "500 39px Arial";
    c.fillText("Rechargeable", 384, 117);
    c.font = "500 46px Arial";
    c.fillText("Li-ion Battery", 384, 174);
    c.fillRect(183, 208, 402, 2);
    c.font = "32px Arial";
    c.fillText("Lithium-ion polymer", 384, 270);
    c.save();
    c.translate(384, 530);
    c.lineWidth = 37;
    c.strokeStyle = "#b1b3b7";
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      c.moveTo(-63, -88);
      c.lineTo(-24, -155);
      c.lineTo(19, -155);
      c.lineTo(68, -69);
      c.stroke();
      c.beginPath();
      c.moveTo(96, -22);
      c.lineTo(21, -54);
      c.lineTo(100, -102);
      c.fill();
      c.rotate((2 * Math.PI) / 3);
    }
    c.restore();
    c.font = "bold 66px Arial";
    c.fillText("Li-ion", 384, 799);
    c.font = "500 31px Arial";
    [
      "WARNING",
      "Potential for fire or burning.",
      "Do not disassemble, puncture,",
      "crush, heat or burn.",
    ].forEach((v, i) => c.fillText(v, 384, 897 + i * 41));
  });
  label(battery, 9, 9, -20, -42, 3.55, (c) => {
    c.fillStyle = "#9ea0a4";
    for (let i = 0; i < 30; i++)
      for (let j = 0; j < 30; j++)
        if (Math.sin(i * j + i * 12 - j * 5) > 0.04)
          c.fillRect(24 + i * 24, 24 + j * 24, 23, 23);
  });
  label(battery, 26, 6, 10.4, -45.64, 3.35, (c) => {
    c.fillStyle = "#73777a";
    c.font = "30px monospace";
    c.fillText("BATTERY MODULE    /   RECYCLE", 24, 39);
    for (let i = 0; i < 115; i++)
      c.fillRect(26 + i * 6, 68, 1 + ((i * 7) % 5), 56);
  });
  // A stacked logic board with exposed ICs, passives, shields and flex sockets.
  slab(logic, board, 20.8, 91.8, 2.3, 3.2, -21.3, 17.65, 0.36, 0.23);
  slab(logic, alu, 20.5, 91.5, 0.27, 3.12, -21.3, 17.65, 1.48);
  slab(logic, mask, 20.45, 91.45, 0.34, 3.08, -21.3, 17.65, 1.79);
  slab(logic, board, 8, 34, 2.9, 2, -8.3, 45, 0.46);
  // A routed PCB texture on both sides. Component pads and sockets above it remain actual geometry.
  const circuit = document.createElement("canvas");
  circuit.width = 512;
  circuit.height = 2304;
  const ink = circuit.getContext("2d")!;
  ink.fillStyle = "#18201f";
  ink.fillRect(0, 0, 512, 2304);
  let noise = 1;
  const rand = () =>
    (noise = (Math.imul(noise, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let j = 0; j < 170; j++) {
    const x = rand() * 500,
      y = rand() * 2304,
      k = rand() < 0.5 ? 1 : -1;
    for (let i = 0; i < 4; i++) {
      ink.strokeStyle = ["#665234", "#3f473c", "#263d35", "#806032"][j % 4];
      ink.lineWidth = 1.64;
      ink.beginPath();
      ink.moveTo(x + 5 * i, y);
      ink.lineTo(x + 5 * i, y + 49 * k);
      ink.lineTo(x + 47 + 5 * i, y + 96 * k);
      ink.lineTo(x + 47 + 5 * i, y + 160 * k);
      ink.stroke();
      ink.fillStyle = "#a38b53";
      ink.fillRect(x + i * 5 - 1, y, 3.2, 3.2);
    }
  }
  for (let j = 0; j < 2600; j++) {
    ink.fillStyle = rand() > 0.7 ? "#bd9b58" : "#465452";
    ink.fillRect(rand() * 512, rand() * 2304, 3.3, 3.3);
  }
  const pcbTex = new T.CanvasTexture(circuit);
  pcbTex.colorSpace = T.SRGBColorSpace;
  pcbTex.anisotropy = 6;
  const pcb = new T.MeshStandardMaterial({
    map: pcbTex,
    metalness: 0.38,
    roughness: 0.48,
  });
  for (const i of [-1, 1]) {
    put(
      logic,
      new T.PlaneGeometry(19.27, 88),
      pcb,
      -21.3,
      17.65,
      i > 0 ? 1.99 : -0.82,
      i > 0 ? 0 : Math.PI,
    );
  }
  for (const y of [57, 41, 26, 8, -10, -23]) {
    for (const side of [-30, -12.4]) {
      disk(logic, gold, side, y, 2.18, 1.33, 0.36);
      screw(logic, side, y, 2.32, 0.88);
    }
  }
  for (const [x, y, w, h] of [
    [-21.5, 51, 13.3, 16],
    [-23.8, 32, 9, 11],
    [-17, -16, 5, 9],
    [-25, -22, 7, 6],
    [-8, 39, 6.58, 10.4],
  ]) {
    slab(logic, black, w + 0.7, h + 0.7, 0.57, 0.42, x, y, 2.23);
    slab(logic, alu, w, h, 0.78, 0.42, x, y, 2.6);
    slab(logic, Ti, w - 0.51, h - 0.51, 0.07, 0.24, x, y, 3.02);
  }
  for (const [g, y, size] of [
    [chip, 13, 13.2],
    [flash, -4.4, 11.7],
  ] as const) {
    slab(g, black, size + 0.4, size + 0.4, 1, 0.62, -21, y, 2.5);
    slab(g, graphite, size, size, 0.54, 0.37, -21, y, 3);
    for (let a = 0; a < 12; a++)
      for (let b = 0; b < 12; b++) {
        const x = -21 + (size * (a - 5.5)) / 13,
          cy = y + (size * (b - 5.5)) / 13;
        put(logic, new T.BoxGeometry(0.5, 0.5, 0.17), gold, x, cy, 2.02);
      }
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 12; j++) {
        if (i > 3 && i < 8 && j > 3 && j < 8) continue;
        put(
          g,
          new T.SphereGeometry(0.245, 7, 5),
          solder,
          -21 + ((i - 5.5) * size) / 13,
          y + ((j - 5.5) * size) / 13,
          1.91,
        );
      }
    outline(
      g,
      edge,
      -21,
      y,
      3.297,
      size - 0.57,
      size - 0.57,
      0.28,
      0.065,
      0.032,
    );
    disk(g, alu, -21 - size * 0.394, y + size * 0.394, 3.31, 0.26, 0.066);
    label(g, size * 0.8, size * 0.8, -21, y, 3.31, (c) => {
      c.fillStyle = "#b2b3b4";
      c.textAlign = "center";
      c.font = "500 125px sans-serif";
      c.fillText(g === chip ? "A17" : "NAND", 384, 387);
      c.font = "500 52px monospace";
      c.fillText(g === chip ? "P R O" : "F L A S H", 384, 472);
      c.font = "28px monospace";
      c.fillStyle = "#929396";
      c.fillText(
        g === chip ? "APPLICATION PROCESSOR" : "SOLID STATE STORAGE",
        384,
        661,
      );
    });
  }
  let seed = 30;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  function passive(x: number, y: number, w: number, h: number, z: number) {
    const v = random();
    slab(logic, black, w + 0.085, h + 0.08, 0.17, 0, x, y, z);
    slab(
      logic,
      v < 0.38 ? ceramic : v < 0.55 ? graphite : edge,
      w,
      h,
      0.37,
      0,
      x,
      y,
      z + 0.16,
    );
    for (const k of [-1, 1])
      slab(
        logic,
        v > 0.81 ? gold : solder,
        w * 0.21,
        h + 0.02,
        0.15,
        0,
        x + k * w * 0.395,
        y,
        z + 0.31,
      );
  }
  for (let row = 0; row < 103; row++) {
    const y = -26.1 + 0.85 * row;
    if ([57, 41, 26, 8, -10, -23].some((k) => Math.abs(k - y) < 1.56)) continue;
    for (const x of [-30.42, -29.16, -13, -11.98]) {
      if (random() > 0.24) passive(x, y, 0.78, 0.48, 2.12);
    }
  }
  for (const [x, y] of [
    [-16, 32],
    [-22, 23],
    [-23, -13],
    [-19, -25],
    [-21, 3.47],
    [-16, 37],
    [-23, 61],
  ])
    socket(logic, x, y, 2.36, 6.87, 15);
  for (const [x, y, w, h] of [
    [-24, 39, 7, 3.6],
    [-15.9, 28, 4, 3.9],
    [-25.6, 27.8, 4.3, 2.86],
    [-24.2, -17, 6.1, 4.1],
    [-9.63, 51.76, 6, 8],
    [-17, 60, 3.4, 2.6],
  ]) {
    slab(logic, dark, w, h, 0.57, 0.16, x, y, 2.36);
    outline(logic, alu, x, y, 2.64, w - 0.32, h - 0.32, 0.09, 0.03, 0.061);
    for (let j = 0; j < 4; j++)
      slab(
        logic,
        alu,
        w * 0.43,
        0.07,
        0.046,
        0,
        x - 0.12 * w,
        y + 0.16 * h - j * 0.29,
        2.67,
      );
  }
  for (let y = 33; y < 57; y += 0.9)
    for (let i = 0; i < 3; i++)
      if (y < 47 || y > 57) passive(-8.46 + i * 1.4, y, 1.04, 0.51, 1.99);
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 4; j++) {
      const x = -27 + i * 1.16,
        y = 42 + j * 1.31;
      slab(logic, i % 2 ? gold : alu, 0.76, 0.85, 0.15, 0, x, y, 3.19);
    }
  for (const [x, y, w, h] of [
    [-21, 44, 14, 24],
    [-21, 17, 15, 18],
    [-21, -6, 12, 15],
    [-22, -19, 9, 7],
  ]) {
    slab(logic, graphite, w, h, 0.74, 0.52, x, y, -1.2);
    outline(logic, edge, x, y, -1.59, w - 0.4, h - 0.4, 0.27, 0.15, 0.1);
  }
  slab(radio, alu, 4, 56, 0.76, 0.55, 29.7, -1, 3.19);
  slab(radio, dark, 3.1, 54, 0.49, 0.44, 29.9, -1, 3.65);
  for (const y of [-22, 17]) {
    slab(radio, Ti, 2.7, 9, 0.44, 0.35, 29.9, y, 4);
    screw(radio, 29.8, y, 4.2, 0.79);
  }
  slab(radio, graphite, 6.7, 4.4, 0.58, 0.52, 27, 25, 3.59);
  disk(radio, gold, 27, 25, 4, 1.12, 0.5);
  for (let i = 0; i < 20; i++) {
    slab(radio, i % 5 ? gold : alu, 1.25, 0.19, 0.21, 0, 29.9, i - 8, 3.997);
  }
  for (let j = 0; j < 3; j++)
    trace(
      radio,
      etched,
      [
        [29.76 + j * 0.27, 9],
        [29.76 + j * 0.27, 13],
        [26.2 + j * 0.27, 16.56],
        [26.2 + j * 0.27, 23],
      ],
      3.99,
      0.11,
    );
  // Bottom speaker housing, charging flex and Taptic Engine.
  slab(frame, graphite, 18.6, 11.7, 4.3, 2.5, 20, -62.8, 0.87, 0.4);
  slab(frame, black, 15.2, 10, 0.5, 1, 19.7, -62.8, 3.1);
  slab(frame, alu, 22, 9, 3.8, 1.3, -18, -61.65, 0.69, 0.22);
  slab(frame, graphite, 20, 8.6, 1.14, 0.82, -18, -61.65, 2.68);
  label(frame, 16.6, 4.4, -18, -61.65, 3.35, (c) => {
    c.fillStyle = "#c8c8c7";
    c.font = "600 72px Arial";
    c.textAlign = "center";
    c.fillText("TAPTIC ENGINE", 384, 138);
  });
  slab(port, copper, 5, 11, 0.62, 0.5, 0, -61.5, 1.55);
  slab(port, graphite, 10, 11, 1.45, 0.8, 0, -65, 1.9);
  slab(port, steel, 12.21, 7, 4.9, 1, 0, -69.5, 0.13, 0.32);
  slab(port, polish, 10.34, 3.86, 0.98, 1.75, 0, -73.38, 0, 0.18, Math.PI / 2);
  slab(port, black, 9.53, 3.2, 0.4, 1.5, 0, -73.9, 0, 0.03, Math.PI / 2);
  slab(port, alu, 6.49, 0.77, 0.29, 0.28, 0, -74.12, 0, 0.03, Math.PI / 2);
  for (const x of [-7.55, 7.55]) {
    slab(port, alu, 3.51, 4, 1.5, 0.7, x, -68, 1);
    screw(port, x, -68, 1.9, 0.9);
  }
  for (const x of [-21, 21]) screw(frame, x, -69, 1.9, 0.7);
  for (let i = -5.5; i <= 5.5; i++) {
    slab(port, gold, 0.22, 0.34, 0.092, 0, i * 0.5, -74.27, 0.28);
    slab(port, gold, 0.22, 0.31, 0.092, 0, i * 0.5, -74.27, -0.29);
  }
  for (const side of [-1, 1]) {
    const a = side;
    slab(port, flex, 20, 3.82, 0.53, 0.42, a * 16.24, -65.38, -0.21);
    for (let i = 0; i < 9; i++)
      trace(
        port,
        copper,
        [
          [a * 3, -62 + i * 0.21],
          [a * 8, -66 + i * 0.21],
          [a * 23, -66 + i * 0.21],
        ],
        0.15,
        0.11,
        0.61,
      );
    slab(port, ribbon, 8, 5, 0.53, 0.62, a * 22.06, -65, 1.06);
    disk(port, gold, 22 * a, -65.14, 1.43, 1.84, 0.46);
    disk(port, black, 22 * a, -65.14, 1.72, 1.02, 0.34);
    slab(port, polish, 1.43, 5.8, 0.34, 0.2, a * 4.15, -69, 2.6);
  }
  for (let i = -4; i <= 4; i++)
    slab(port, etched, 0.35, 3.92, 0.45, 0, i * 0.69, -64.35, 2.57);
  // OLED panel, glass border, front sensors and ribbons.
  slab(display, polish, 70.4, 145.85, 1.04, 12.3, 0, 0, 3.98, 0.4);
  slab(display, black, 70, 145.6, 1, 12.18, 0, 0, 4.4, 0.34);
  slab(display, glass, 67.5, 142.9, 0.19, 11.72, 0, 0, 4.94);
  slab(display, graphite, 64, 138, 0.32, 10, 0, 0, 3.32);
  for (const y of [9, -7]) {
    slab(display, copper, 16, 5, 0.3, 0.4, -18, y, 3.05);
    slab(display, graphite, 2.8, 6, 0.43, 0.34, -11, y, 2.7);
  }
  for (const y of [9, -7]) {
    const path = new T.CatmullRomCurve3(
      [
        [-17, y, 2.93],
        [-10, y, 2.8],
        [-5, y, 2.26],
        [0, y, 0.34],
        [1.85, y, -4.12],
        [-3.21, y, -7.81],
        [-8.62, y, -8.97],
        [-10.13, y, -12.01],
      ].map((a) => new T.Vector3(...a)),
    );
    const band = new T.Shape();
    band.moveTo(-3.3, -0.17);
    band.lineTo(3.3, -0.17);
    band.lineTo(3.3, 0.17);
    band.lineTo(-3.3, 0.17);
    band.closePath();
    put(
      ribbons,
      new T.ExtrudeGeometry(band, {
        steps: 35,
        bevelEnabled: false,
        extrudePath: path,
      }),
      flex,
      0,
      0,
      0,
    );
    for (const i of [-1, 1])
      put(
        ribbons,
        new T.TubeGeometry(path, 26, 0.14, 5, false),
        etched,
        0,
        y * 0 + i * 2.9,
        0,
      );
    socket(ribbons, -10.13, y, -12.05, 6.32, 11);
  }
  outline(display, polish, 0, 0, 4.87, 69.62, 144.92, 12.08, 0.23, 0.21);
  slab(display, edge, 14, 0.47, 0.19, 0.2, 0, 71.36, 5);
  for (let i = 0; i < 32; i++)
    slab(display, black, 0.26, 0.36, 0.11, 0, -6.48 + 0.42 * i, 71.36, 5.08);
  const surface = contour(66.6, 141.42, 11.4);
  const screen = new T.ShapeGeometry(surface, 18),
    uv = screen.attributes.uv,
    pt = screen.attributes.position;
  for (let i = 0; i < pt.count; i++)
    uv.setXY(i, pt.getX(i) / 66.6 + 0.5, pt.getY(i) / 141.42 + 0.5);
  const image = document.createElement("canvas");
  image.width = 580;
  image.height = 1230;
  const c = image.getContext("2d")!;
  // Original lock-screen artwork, with warm titanium sand against a dark crease.
  const dust = c.createImageData(580, 1230);
  let seed2 = 787;
  for (let y = 0; y < 1230; y++) {
    const t = y / 1230;
    const edge =
      284 + 244 * Math.sin(5.69 * t - 1.42) + 89 * Math.sin(10.1 * t - 1.2);
    for (let x = 0; x < 580; x++) {
      const d = x - edge;
      seed2 = (Math.imul(seed2, 1664525) + 1013904223) >>> 0;
      const grain = seed2 / 4294967296 - 0.5;
      const rim = Math.exp(-Math.abs(d) / 75);
      const fog = Math.exp(-Math.abs(d - 64) / 360);
      const light = d > 0 ? 0.25 + fog * 0.78 : rim * 0.79 + 0.125;
      const amp = Math.max(
        0.04,
        light * (0.48 + 0.43 * Math.cos(t * 5.98)) +
          0.24 * rim +
          Math.max(0, t - 0.5) * 0.48,
      );
      const v = 207 * amp + grain * (12 + 67 * amp);
      const fire =
        Math.exp(-Math.abs(d) / 116) * Math.exp(-Math.abs(y - 814) / 276);
      const j = (y * 580 + x) * 4;
      dust.data[j] = v * 1.06 + fire * 170;
      dust.data[j + 1] = v * 0.96 + fire * 42;
      dust.data[j + 2] = v * 0.85 + fire * 4;
      dust.data[j + 3] = 255;
    }
  }
  c.putImageData(dust, 0, 0);
  c.fillStyle = "#fffbf4";
  c.textAlign = "center";
  c.font = "500 26px Arial";
  c.fillText("Tuesday, 12 September", 290, 153);
  c.font = "600 155px Arial";
  c.letterSpacing = "-8px";
  c.fillText("9:41", 284, 283);
  c.letterSpacing = "0px";
  // Status glyphs, home indicator and the two lock-screen shortcuts.
  const fillRect = (x: number, y: number, w: number, h: number, r: number) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  for (let j = 0; j < 4; j++)
    fillRect(420 + j * 6, 54 - j * 4, 4.3, 5 + 4 * j, 1.6);
  c.strokeStyle = "#fff9ef";
  c.lineWidth = 3.4;
  for (const r of [6, 11, 16]) {
    c.beginPath();
    c.arc(466, 59, r, 3.94, 5.49);
    c.stroke();
  }
  fillRect(463.6, 55, 4.8, 4.8, 2);
  c.lineWidth = 1.8;
  c.beginPath();
  c.roundRect(490, 42, 31, 16, 4);
  c.stroke();
  fillRect(492.5, 44.5, 26, 11, 2);
  fillRect(523, 46, 2, 8, 1);
  fillRect(181, 1206, 218, 6.3, 3);
  c.fillStyle = "#14141291";
  for (const x of [90, 490]) fillRect(x - 34, 1070, 68, 68, 34);
  c.fillStyle = "#fffdf6";
  fillRect(84, 1100, 12, 20, 3);
  fillRect(80, 1093, 20, 8, 2);
  fillRect(80, 1088, 20, 3, 1);
  fillRect(474, 1094, 32, 22, 5);
  fillRect(482, 1090, 16, 7, 3);
  c.fillStyle = "#222";
  fillRect(483, 1098, 14, 14, 7);
  c.fillStyle = "#fff";
  fillRect(485, 1100, 10, 10, 5);
  const sheen = c.createLinearGradient(0, 0, 570, 890);
  sheen.addColorStop(0, "#becfe348");
  sheen.addColorStop(0.42, "#a2c3fe0d");
  sheen.addColorStop(0.421, "#8fcbff00");
  sheen.addColorStop(0.97, "#29120816");
  c.fillStyle = sheen;
  c.fillRect(0, 0, image.width, image.height);
  const wallpaper = new T.CanvasTexture(image);
  wallpaper.anisotropy = 4;
  wallpaper.colorSpace = T.SRGBColorSpace;
  put(
    display,
    screen,
    new T.MeshBasicMaterial({ map: wallpaper, toneMapped: false }),
    0,
    0,
    5.095,
  );
  slab(display, black, 21, 5.6, 0.23, 2.75, 0, 64.39, 5.14);
  disk(display, lens, 6.94, 64.4, 5.3, 1.57, 0.12);
  // Back plate flex routes on the coil side.
  for (const k of [-1, 1]) {
    const r = k;
    slab(frame, edge, 2.7, 78, 0.31, 0.54, r * 31, -3, -3.4);
    for (let i = -3; i <= 3; i++)
      disk(frame, black, r * 31, -3 + i * 12, -3.64, 0.67, 0.28);
    slab(frame, black, 19, 7, 0.73, 0.7, r * 15, -59, -3.32);
    slab(frame, alu, 9, 4.3, 0.67, 0.55, r * 12, -59, -3.81);
  }
  for (let i = 0; i < 5; i++)
    trace(
      frame,
      etched,
      [
        [-26 + i * 0.52, 40],
        [-26 + i * 0.52, 24],
        [-19 + i * 0.52, 17],
        [-19 + i * 0.52, -1],
      ],
      -3.67,
      0.18,
      0.17,
    );
  outline(frame, edge, 0, 0, -3.67, 66.7, 142.12, 11.61, 0.36, 0.3);
  // Object-space finish. The linear texture follows the milled metal through rotations.
  for (const material of [
    Ti,
    satin,
    surround,
    steel,
    graphite,
    alu,
    cell,
    carbon,
    edge,
    polish,
    mask,
    flex,
    coating,
    glass,
    black,
    dark,
    board,
  ]) {
    const brushed = [Ti, alu, steel, polish].includes(material);
    const strength = brushed ? 0.074 : 0.052;
    material.customProgramCacheKey = () =>
      brushed ? "milled-v1" : "graphite-v1";
    material.onBeforeCompile = (shader) => {
      shader.vertexShader =
        "varying vec3 vPart;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvPart=position;",
        );
      shader.fragmentShader =
        "varying vec3 vPart;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        vec3 co = vPart;
        vec2 field = vec2(co.x + co.z*0.71,co.y - co.z*0.43);
        vec3 hash3=fract(vec3(field.xyx) * vec3(.397,.439,.331));
        hash3+= dot(hash3,hash3.yzx+43.24);
        float grain = fract((hash3.x+hash3.y)*hash3.z);
        float lines=sin(field.x*148.5+sin(field.x*76.9+field.y*.12))*.5+.5;
        float silk=.73+.40*smoothstep(-66.,55.,field.y-0.46*field.x);
        float reflectance=smoothstep(0.25,1.0,abs(normal.z));
        float edgeBounce=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight*=silk*(1.0 + ${strength} * (grain*2.-1.) + ${brushed ? 0.046 : 0.009}*(lines-.5));
        outgoingLight+=vec3(.009,.010,.012)*reflectance + vec3(.096,.10,.11)*edgeBounce;
        float fresnel=1.-max(0.,dot(normal,normalize(vViewPosition)));
        float band=smoothstep(-56.,64.,19.+field.x*.45+field.y);
        float strip=1.-smoothstep(0.,49.,abs(field.y+field.x*.61-36.));
        float hairline=1.-smoothstep(.0,4.5,abs(field.y+field.x*.31-54.));
        outgoingLight += ${brushed ? "(.19*band+.18*strip+.15*hairline)" : "(.006*band+.014*strip+.003*hairline)"}*vec3(.79,.86,1.) * (.64+.36*grain);
        outgoingLight+=vec3(.72,.25,.055)*pow(fresnel,4.)*(1.0-band)*.38;
        #include <opaque_fragment>
      `,
        );
    };
  }
  // Bake fixed objects together to limit draw calls when orbiting on a phone.
  for (const [g, map] of batches)
    for (const [material, geos] of map) {
      const merged = mergeGeometries(geos);
      const surface = new T.Mesh(merged, material);
      surface.castShadow = surface.receiveShadow = !(
        material instanceof T.MeshBasicMaterial
      );
      g.add(surface);
      geos.forEach((geo) => geo.dispose());
    }
  batches.clear();
  return {
    root,
    frame,
    fittings,
    ribbons,
    display,
    logic,
    battery,
    back,
    camera,
    coil,
    radio,
    port,
    chip,
    flash,
  };
}
