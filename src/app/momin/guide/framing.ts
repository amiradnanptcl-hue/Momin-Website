import anchors from "./points.json";
import type { Pose, Spot, Points } from "./rig";
import type { Picture } from "./paths";

// Keep the Duo's poster and texture sheet on the same revision. Older
// cached assets use folded proportions and don't line up with the open pins.
const hingeRevision = (id: number) => (id === 301318 ? "?v=hinge-1" : "");

export const renderPath = (id: number, pose: Pose) =>
  `/checkup/spatial/${id}-${pose}.webp` +
  (pose === "exploded" ? hingeRevision(id) : "");

export const turnPath = (id: number) =>
  `/checkup/turn/${id}.webp` + hingeRevision(id);

export const partPositions = (id: number, pose: Pose): Points =>
  (anchors as Record<string, Partial<Record<Pose, Points>>>)[id]?.[pose] ?? {};

// Keep the selected part at (left, top) in the tile as the device geometry
// changes. Only use the four images already shown by the first six tiles.
type Frame = [
  pose: Exclude<Pose, "exploded">,
  ...crop:
    [] | [part: Spot, zoom: number, left: number, top: number, tilt: number],
];
const frames: Partial<Record<Picture, Frame>> = {
  charge: ["port"],
  power: ["front"],
  screen: ["front"],
  battery: ["inside"],
  camera: ["back"],
  water: ["port"],
  glass: ["front", "screen", 285, 51, 81, -19],
  heat: ["inside", "battery", 245, 42, 56, -10],
  loop: ["front", "screen", 215, 50, 65, 9],
  speaker: ["port", "sound", 257, 33, 58, -6],
  mic: ["port", "port", 213, 35, 56, 9],
  signal: ["front", "sensor", 298, 44, 29, -14],
  sim: ["inside", "board", 303, 61, 56, 17],
  wifi: ["front", "sensor", 281, 48, 22, 5],
  bluetooth: ["front", "screen", 246, 51, 68, -13],
  buttons: ["front", "up", 338, 36, 50, 19],
  sensor: ["front", "sensor", 313, 49, 28, -6],
  haptic: ["inside", "port", 225, 47, 87, -14],
  wireless: ["back", "back", 221, 50, 50, 12],
  limit: ["front", "screen", 267, 50, 72, -5],
  face: ["front", "sensor", 265, 51, 23, 0],
  touch: ["front", "home", 290, 50, 54, -10],
  hinge: ["front", "screen", 204, 50, 54, 10],
  pencil: ["front", "screen", 179, 45, 61, -10],
  display: ["front", "screen", 294, 50, 70, 8],
  alert: ["port", "port", 192, 50, 71, -15],
  flash: ["back", "lens", 365, 49, 49, 13],
};

export function symptomFrame(id: number, fault: Picture) {
  const frame = frames[fault];
  if (!frame) return;
  const [pose, part, zoom, left, top, tilt] = frame;
  if (!part) return { pose };
  const points = partPositions(id, pose);
  const anchor = part === "home" && !points.home ? points.side : points[part];
  if (!anchor) return;
  const [x, y] = anchor;
  return {
    pose,
    style: {
      width: zoom + "%",
      left: left + "%",
      top: top + "%",
      transformOrigin: x + "% " + y + "%",
      transform: "translate(-" + x + "%,-" + y + "%) rotate(" + tilt + "deg)",
    },
  };
}
