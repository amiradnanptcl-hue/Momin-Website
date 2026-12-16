import * as T from "three";
import { makeHardware } from "./hardware";

// Each pose stores the view height, three camera angles, the amount of
// separation, and which physical part the camera should follow.
const shots = [
  [219, 0.12, -0.989, -0.399, 1, 0], // Full teardown
  [208, 0.06, -0.99, -0.3, 0.92, 0],
  [131, -0.38, 0.42, 0.21, 0.19, 0.86],
  [124, -0.16, -0.52, -0.69, 0.21, 0.96],
  [47, -0.73, -0.53, -0.48, 0.12, 1],
  [57, -0.78, 0.23, -0.26, 0.12, 1],
  [101, -0.38, -2.62, 0.29, 0.15, 0.91],
  [86, -0.21, 0.59, 0.44, 0.21, 0.77],
  [45, -0.49, -0.58, 0.38, 0.15, 0.93],
  [172, -0.25, -0.46, -0.25, 0, 0],
];
function studioLights() {
  const w = 512,
    h = 256,
    arr = new Float32Array(w * h * 4);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / w,
        y = j / h,
        n = (j * w + i) * 4;
      const box = (cx: number, cy: number, dx: number, dy: number) =>
        Math.exp(-Math.pow((x - cx) / dx, 8) - Math.pow((y - cy) / dy, 6));
      const silver =
        0.008 +
        0.26 * y * y +
        9 * box(0.39, 0.76, 0.11, 0.07) +
        7 * box(0.16, 0.34, 0.019, 0.14) +
        12 * box(0.72, 0.44, 0.012, 0.38) +
        14 * box(0.9, 0.8, 0.125, 0.06) +
        8 * box(0.31, 0.46, 0.013, 0.19) +
        5 * box(0.29, 0.23, 0.15, 0.023);
      const orange =
        4.3 * box(0.603, 0.42, 0.014, 0.17) +
        3.2 * box(0.094, 0.59, 0.017, 0.21);
      arr[n] = silver + orange;
      arr[n + 1] = silver + 0.165 * orange;
      arr[n + 2] = silver * 1.06 + 0.016 * orange;
      arr[n + 3] = 1;
    }
  const texture = new T.DataTexture(arr, w, h, T.RGBAFormat, T.FloatType);
  texture.mapping = T.EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  return texture;
}
export function createStage(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(),
    lens = new T.PerspectiveCamera(26, 1, 115, 890);
  lens.position.z = 485;
  const env = studioLights();
  scene.environment = env;
  scene.environmentIntensity = 0.52;
  const light = (
    col: number,
    power: number,
    x: number,
    y: number,
    z: number,
  ) => {
    const l = new T.DirectionalLight(col, power);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  };
  const key = light(0xfff8ef, 1.84, 94, 154, 190);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, {
    near: 30,
    far: 472,
    left: -133,
    right: 133,
    top: 133,
    bottom: -133,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = 0.1;
  key.shadow.bias = -0.00019;
  key.shadow.radius = 2.8;
  light(0xcde8ff, 1.2, -6, 5, 0.1);
  light(0xf86119, 0.89, -1, 0, -3);
  light(0xff6a28, 2.4, 4, 4, -4);
  light(0xc4d9ff, 0.56, 0, -3, 1);
  const h = makeHardware();
  scene.add(h.root);
  const selected = [
    h.display,
    h.battery,
    h.logic,
    h.chip,
    h.port,
    h.coil,
    h.radio,
    h.flash,
  ];
  const spots = [
    [0, -5, 5],
    [5, -12, 3],
    [-21, 17, 2],
    [-21, 13, 3],
    [0, -69.5, 0.7],
    [0, -4, -2.3],
    [29, 6, 3],
    [-21, -4.4, 3],
  ];
  let aspect = 1;
  function resize(width: number, height: number, ratio: number) {
    aspect = width / Math.max(1, height);
    renderer.setPixelRatio(Math.min(ratio, 1520 / Math.max(1, width, height)));
    renderer.setSize(width, height, false);
  }
  const needles = [
    [h.display, -13, 24, 5.2],
    [h.logic, -20, 53, 3.1],
    [h.port, 0, -68, 1],
    [h.coil, 22, -13, -2.3],
  ] as const;
  // The camera follows the assembly. Point the note at the actual working
  // surface, including the exposed solder pads under the lifted chip.
  const markers = [
    [h.display, -2, -5, 5.2],
    [h.battery, 5, -15, 3],
    [h.logic, -21, 17, 3],
    [h.logic, -20.49, 12.49, 2.1],
    [h.port, 0, -74.14, 0.39],
    [h.coil, -18.5, -14.4, -3.04],
    [h.radio, 29.9, 6, 4],
    [h.flash, -23, -6.9, 3.3],
  ] as const;
  const offset = new T.Vector3(),
    marker = new T.Vector3();
  function render(
    from: number,
    to: number,
    mix: number,
    spin = 0,
    zoom = 1,
    pitch = 0,
    extent = 1,
  ) {
    const blend = (a: number, b: number) => a * (1 - mix) + b * mix;
    const [size, rx, ry, rz, split] = shots[from + 1].map((v, i) =>
      blend(v, shots[to + 1][i]),
    );
    const strength = (i: number) => blend(+(from === i), +(to === i));
    const overview = strength(-1) + strength(0);
    const open = split * extent;
    const screen = 0,
      rear = strength(5),
      assembled = strength(8);
    const away = Math.max(0, 1 - screen - overview - assembled);
    const lift = (amount: number, delay: number) => {
      const t = T.MathUtils.clamp((open - delay) / (1 - delay), 0, 1);
      return amount * (0.48 * open + 0.52 * t * t * (3 - 2 * t));
    };
    h.display.position.set(
      -9 * open - 137 * away,
      -5 * open,
      lift(81, 0) + screen * 12 + away * 8,
    );
    h.display.rotation.y = 0.11 * open;
    h.ribbons.position.copy(h.display.position);
    h.ribbons.rotation.copy(h.display.rotation);
    h.ribbons.scale.z = 0.026 + 0.974 * Math.min(1, open * 4);
    h.ribbons.visible = open > 0.05;
    h.battery.position.set(
      5 * open,
      -3 * open,
      lift(19, 0.13) + strength(1) * 37,
    );
    h.logic.position.set(
      -open * 2,
      open * 1.5,
      lift(31, 0.11) + strength(2) * 41 + strength(3) * 13 + strength(7) * 17,
    );
    h.chip.position.copy(h.logic.position);
    h.chip.position.z += strength(3) * 14 + overview * open * 3;
    h.flash.position.copy(h.logic.position);
    h.flash.position.z += strength(7) * 13;
    h.radio.position.set(
      6 * open + strength(6) * 15,
      2 * open,
      lift(6, 0.17) + strength(6) * 19,
    );
    h.port.position.set(
      0,
      -5 * open - strength(4) * 18,
      lift(30, 0.19) + strength(4) * 16,
    );
    h.camera.position.set(4 * open, 7 * open, lift(24, 0.1) - 1.1);
    h.logic.rotation.y = 0.235 * overview * open;
    h.chip.rotation.y = h.flash.rotation.y = h.logic.rotation.y;
    h.camera.rotation.y = 0.19 * overview * open;
    h.frame.position.z = -lift(20, 0.13);
    h.fittings.position.set(0, 0, lift(46, 0.07));
    h.coil.position.set(0, -2 * open, -lift(57, 0.17) - rear * 26);
    h.back.position.set(0, 0, -lift(84, 0.1) - rear * 115);
    h.back.visible = rear < 0.64;
    h.back.rotation.y = overview * open * 3.55;
    h.back.position.x += 14 * overview * open;
    h.back.position.z -= 10 * overview * open;
    h.display.rotation.y += 0.23 * overview * open;
    h.display.position.z += 0.53;
    h.display.position.x -= 3 * open;
    h.ribbons.position.x = h.display.position.x;
    h.display.visible = away < 0.93;
    h.ribbons.visible = h.ribbons.visible && h.display.visible;
    h.fittings.visible = open > 0.4;
    if (overview > 0) {
      h.back.position.y += open * overview * 5;
      h.display.position.y -= open * overview * 7;
      h.ribbons.position.y = h.display.position.y;
    }
    h.root.rotation.set(
      rx + pitch + Math.sin(mix * Math.PI) * 0.085,
      ry + spin,
      rz,
      "ZXY",
    );
    function focus(index: number) {
      if (index === -1 || index === 0) return new T.Vector3(0, 0, 0);
      if (index === 8) return new T.Vector3();
      return new T.Vector3(...spots[index])
        .add(selected[index].position)
        .multiplyScalar(shots[index + 1][5]);
    }
    offset
      .copy(focus(from))
      .lerp(focus(to), mix)
      .applyQuaternion(h.root.quaternion);
    h.root.position.copy(offset).negate();
    // Magnify around the solder pad, socket or other highlighted surface.
    // The same point stays under the pin as the user zooms in.
    const partMarker = markers[to];
    if (partMarker && zoom !== 1) {
      const [part, x, y, z] = partMarker;
      marker.set(x, y, z);
      part.localToWorld(marker);
      h.root.position.x -= marker.x * (1 - 1 / zoom);
      h.root.position.y -= marker.y * (1 - 1 / zoom);
    }
    const panelSize = size - overview * (1 - extent) * 30;
    const fit = T.MathUtils.lerp(0.79, 1.25, overview * extent);
    const f = (panelSize * 0.5) / zoom / Math.min(aspect / fit, 1);
    lens.fov = (2 * Math.atan(f / lens.position.z) * 180) / Math.PI;
    lens.aspect = aspect;
    lens.updateProjectionMatrix();
    renderer.render(scene, lens);
    if (markers[to]) {
      const [part, x, y, z] = markers[to];
      marker.set(x, y, z).applyMatrix4(part.matrixWorld).project(lens);
    }
    const x = (marker.x + 1) * 50,
      y = (1 - marker.y) * 50;
    const anchors =
      to === -1 && mix === 1 && extent > 0.98 && !spin && !pitch && zoom === 1
        ? needles.map(([obj, a, b, c]) => {
            marker.set(a, b, c).applyMatrix4(obj.matrixWorld).project(lens);
            return [(marker.x + 1) * 50, (1 - marker.y) * 50];
          })
        : null;
    return { x, y, anchors };
  }
  function dispose() {
    scene.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        obj.geometry.dispose();
        obj.material.map?.dispose();
        obj.material.dispose();
      }
    });
    key.shadow.dispose();
    env.dispose();
    renderer.dispose();
  }
  return { resize, render, dispose };
}
