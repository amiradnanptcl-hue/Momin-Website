import type { Pose } from "./rig";

const views: Record<Pose, number[]> = {
  front: [0.09, Math.PI + 0.34, -0.115, 1.125],
  back: [-0.26, 0.52, -0.29, 1.2],
  inside: [-0.03, 0.21, -0.12, 1.11],
  exploded: [-0.265, 0.79, -0.243, 1.34],
  port: [-1.28, 0.08, -0.23, 0.49],
};

// Orthographic bounds in millimetres for both the textured planes and meshes.
export function projection(
  pose: Pose,
  w: number,
  h: number,
  yaw: number,
  pitch: number,
) {
  const [rx, ry, rz, size] = views[pose];
  const open = pose === "exploded";
  // Ease the camera back while the separated layers swing across the frame.
  // Preserve the exact resting projection so the still and pin coordinates match.
  const swing = Math.min(
    1,
    Math.abs(Math.sin(yaw / 2)) * 2.5 + Math.abs(pitch),
  );
  const pad = open
    ? Math.max(1, (w / h) * 1.83) * (1 + 0.2 * swing + Math.abs(pitch) * 0.48)
    : 1;
  const sy = h * size * pad;
  return {
    rx: rx + pitch,
    ry: ry + yaw,
    rz: open ? rz * (1 - 0.48 * swing) : rz,
    sy,
    sx: sy * 1.56,
    open,
    inside: pose === "inside",
  };
}
