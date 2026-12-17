import * as T from "three";

export function studioLights() {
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
