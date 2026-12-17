import {
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import positions from "./callouts.json";

type GuideMap = {
  width: number;
  height: number;
  radius: number;
  // Original image pixels: number centre followed by the component end of its leader.
  points: number[][];
};
export const callouts = (image: string): GuideMap | undefined =>
  (positions as Record<string, GuideMap>)[image];

// Match object-fit: contain and the SVG's xMidYMid. The surrounding white
// space varies considerably between a portrait phone and a landscape laptop.
function fit(frame: DOMRect, map: GuideMap) {
  return Math.min(frame.width / map.width, frame.height / map.height);
}

export function partAt(event: MouseEvent<HTMLButtonElement>, image: string) {
  const map = callouts(image);
  const art = event.currentTarget.querySelector(".map-art");
  if (!map || !art) return -1;
  const rect = art.getBoundingClientRect();
  const scale = fit(rect, map);
  const x = event.clientX - rect.left - rect.width / 2;
  const y = event.clientY - rect.top - rect.height / 2;
  let hit = -1,
    nearest = Math.max(12, map.radius * scale * 1.15);
  map.points.forEach(([cx, cy], i) => {
    const distance = Math.hypot(
      x - (cx - map.width / 2) * scale,
      y - (cy - map.height / 2) * scale,
    );
    if (distance < nearest) {
      nearest = distance;
      hit = i;
    }
  });
  return hit;
}

export function PartDiagram({
  image,
  part,
  children,
}: {
  image: string;
  part: number;
  children: ReactNode;
}) {
  const art = useRef<HTMLSpanElement>(null);
  const map = callouts(image);
  const point = map?.points[part];
  useLayoutEffect(() => {
    const plane = art.current;
    const frame = plane?.parentElement;
    if (!plane || !frame || !map || !point) return;
    const [x, y, tx, ty] = point;
    const place = () => {
      const box = frame.getBoundingClientRect();
      const scale = fit(box, map);
      if (!scale) return;
      // Fit both the printed number and the component, even for the longest leaders.
      const pad = map.radius * 3;
      const z = Math.min(
        2.35,
        box.width / (scale * (Math.abs(tx - x) + pad)),
        box.height / (scale * (Math.abs(ty - y) + pad)),
      );
      const dx = ((map.width - x - tx) * scale * z) / 2,
        dy = ((map.height - y - ty) * scale * z) / 2;
      plane.style.transform = `translate(${dx}px,${dy}px) scale(${z})`;
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(frame);
    return () => {
      observer.disconnect();
      plane.style.removeProperty("transform");
    };
  }, [map, point]);
  if (!map) return children;
  const [x, y, tx, ty] = point ?? [];
  const r = map.radius;
  return (
    <span className="map-frame">
      <span ref={art} className="map-art">
        {children}
        {point && (
          <svg
            key={part}
            viewBox={`0 0 ${map.width} ${map.height}`}
            aria-hidden="true"
            className="map-target"
          >
            <circle
              cx={x}
              cy={y}
              r={r * 1.04}
              fill="#ff7236"
              stroke="#24150f"
              strokeWidth={r * 0.09}
            />
            <text
              x={x}
              y={y + r * 0.4}
              textAnchor="middle"
              fill="#1c100b"
              fontSize={r * 1.16}
              fontWeight="750"
            >
              {part + 1}
            </text>
            <circle
              cx={tx}
              cy={ty}
              r={r * 0.64}
              fill="#ff852018"
              stroke="#25150a"
              strokeWidth={r * 0.26}
            />
            <circle
              cx={tx}
              cy={ty}
              r={r * 0.64}
              fill="none"
              stroke="#ff884b"
              strokeWidth={r * 0.16}
            />
          </svg>
        )}
      </span>
    </span>
  );
}
