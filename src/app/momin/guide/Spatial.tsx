import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type CSSProperties,
} from "react";
import {
  Rotate3D,
  Plus,
  RotateCcw,
  ChevronRight,
  Smartphone,
  Camera,
  Cpu,
  Layers,
  Plug,
  X,
  Check,
  ShieldAlert,
  Zap,
  Droplet,
  Clock,
  Unplug,
  Wind,
  Thermometer,
  AudioLines,
} from "lucide-react";
import { limitedDevice } from "../media";
import { urNumber } from "../content";
import { defaultPhone } from "./artwork";
import { type Device } from "./device";
import { type Picture } from "./paths";
import type { Pose, Spot, Points, makeRig } from "./rig";
import { ActionOverlay, cueFor } from "./Actions";
import anchors from "./points.json";

const planes = {
  front: ["Front", "سامنے", Smartphone],
  back: ["Back", "پیچھے", Camera],
  inside: ["Inside", "اندر", Cpu],
  exploded: ["Exploded", "پرتیں", Layers],
  port: ["Port", "پورٹ", Plug],
} as const;
const labels: Record<Spot, [string, string, Picture]> = {
  screen: ["Display", "اسکرین", "screen"],
  lens: ["Camera", "کیمرہ", "camera"],
  battery: ["Battery", "بیٹری", "battery"],
  port: ["Charging port", "چارجنگ پورٹ", "charge"],
  board: ["Logic board", "لاجک بورڈ", "loop"],
  up: ["Volume up", "آواز بڑھائیں", "buttons"],
  down: ["Volume down", "آواز کم کریں", "buttons"],
  side: ["Side button", "سائیڈ بٹن", "power"],
  home: ["Home button", "ہوم بٹن", "touch"],
  sensor: ["Front sensor", "سامنے کا سینسر", "face"],
  back: ["Back cover", "پچھلا حصہ", "glass"],
  sound: ["Speaker", "اسپیکر", "speaker"],
};
const spots: Record<Pose, Spot[]> = {
  exploded: ["screen", "lens", "battery", "port"],
  inside: ["lens", "battery", "board", "port"],
  front: ["screen", "side", "up"],
  back: ["lens", "back", "side"],
  port: ["port", "sound"],
};
type Cue = [Pose, Spot];
function target(pic?: Picture, issue?: Picture): Cue {
  if (pic === "solved") return ["front", "screen"];
  if (pic === "restart" || pic === "guide") return ["front", "side"];
  if (pic === "hazard") return ["inside", "battery"];
  if (pic === "loop") return ["front", "side"];
  if (issue === "wireless" && pic !== "inspect") return ["front", "screen"];
  if (pic === "haptic" || pic === "speaker") return ["front", "screen"];
  if (
    pic === "remove" ||
    pic === "adapter" ||
    pic === "charge" ||
    pic === "dry" ||
    pic === "water"
  )
    return ["port", "port"];
  if (pic === "hour" || pic === "wait") return ["inside", "battery"];
  if (pic === "lens") return ["back", "lens"];
  if (pic === "listen" || pic === "record") return ["port", "sound"];
  if (
    pic === "settings" ||
    pic === "compare" ||
    pic === "flight" ||
    pic === "signal" ||
    pic === "wifi" ||
    pic === "light"
  )
    return ["front", "screen"];
  switch (issue) {
    case "wireless":
      return ["back", "back"];
    case "camera":
    case "flash":
      return ["back", "lens"];
    case "heat":
    case "battery":
    case "limit":
      return ["inside", "battery"];
    case "alert":
    case "charge":
    case "water":
      return ["port", "port"];
    case "mic":
    case "speaker":
    case "haptic":
      return ["port", "sound"];
    case "loop":
    case "power":
      return ["front", "side"];
    case "buttons":
      return ["front", "up"];
    case "face":
    case "sensor":
      return ["front", "sensor"];
    case "touch":
      return ["front", "home"];
    case "glass":
      return ["back", "back"];
    case "hinge":
      return ["back", "side"];
    case "bluetooth":
    case "wifi":
    case "sim":
    case "signal":
      return ["front", "screen"];
    case "pencil":
    case "screen":
    case "display":
      return ["front", "screen"];
    default:
      return ["exploded", "battery"];
  }
}
export const renderPath = (id: number, pose: Pose) =>
  "/checkup/spatial/" + id + "-" + pose + ".webp";
const pos = (point: number[]): CSSProperties => ({
  left: point[0] + "%",
  top: point[1] + "%",
});
type Rig = ReturnType<typeof makeRig>;
type Orbit = {
  x: number;
  y: number;
  yaw: number;
  pitch: number;
  pointer: number;
};
type Props = {
  d: Device;
  l: number;
  pic?: Picture;
  issue?: Picture;
  start: (key: Picture) => void;
};

function Sequence({ d, l, points }: { d: Device; l: number; points: Points }) {
  const paired = d.seven || d.chord;
  const keys: Spot[] = paired
    ? [d.seven ? "down" : "home", "side"]
    : ["up", "down", "side"];
  const [current, select] = useState(0);
  const tap = l ? "دبائیں، چھوڑیں" : "Quick press",
    hold = l ? "دبائے رکھیں" : "Hold";
  const name = (s: Spot) =>
    s === "side" && d.top ? (l ? "اوپر والا بٹن" : "Top button") : labels[s][l];
  return (
    <>
      {keys.map((key, i) => (
        <span
          key={key}
          className="press-dot"
          data-on={paired || i === current}
          style={pos(points[key]!)}
        >
          <span>{paired ? hold : l ? urNumber(i + 1) : i + 1}</span>
        </span>
      ))}
      <div className="sequence-cues" dir={l ? "rtl" : "ltr"}>
        {paired ? (
          <strong>
            {l ? "دونوں ایک ساتھ دبائے رکھیں" : "Hold both together"}
          </strong>
        ) : null}
        {keys.map((key, i) =>
          paired ? (
            <span key={key}>{name(key)}</span>
          ) : (
            <button
              key={key}
              onClick={() => select(i)}
              aria-pressed={current === i}
            >
              <b>{l ? urNumber(i + 1) : i + 1}</b>
              <span>
                {name(key)}
                <small>{i === 2 ? hold : tap}</small>
              </span>
            </button>
          ),
        )}
      </div>
    </>
  );
}

function VisualCue({
  pic,
  issue,
  spot,
  l,
  points,
  d,
}: {
  pic: Picture;
  issue?: Picture;
  spot: Spot;
  l: number;
  points: Points;
  d: Device;
}) {
  if (pic === "restart" && d.entry)
    return <Sequence d={d} l={l} points={points} />;
  const isWet = pic === "water" || pic === "dry" || issue === "water";
  const time =
    pic === "hour"
      ? 60
      : pic === "wait" || (pic === "adapter" && issue === "charge")
        ? 30
        : 0;
  const instruction =
    pic === "solved"
      ? [Check, "Working", "درست"]
      : pic === "hazard"
        ? [ShieldAlert, "Stop", "رکیں"]
        : pic === "heat"
          ? [Thermometer, "Cool down", "ٹھنڈا ہونے دیں"]
          : pic === "dry"
            ? [Wind, "Air-dry", "ہوا میں خشک کریں"]
            : isWet
              ? [Droplet, "Unplug", "کیبل نکالیں"]
              : pic === "charge" || pic === "remove"
                ? [Unplug, "Unplug", "کیبل نکالیں"]
                : time
                  ? [Clock, time + " min", urNumber(time) + " منٹ"]
                  : issue === "wireless"
                    ? cueFor("wireless")
                    : pic === "battery" && d.year < 2013
                      ? null
                      : cueFor(pic);
  const Badge = instruction
    ? (instruction[0] as typeof Check)
    : spot === "sound"
      ? AudioLines
      : spot === "port"
        ? Zap
        : null;
  const label = instruction
    ? String(instruction[l + 1])
    : spot === "port"
      ? d.port
      : spot === "side" && d.top
        ? l
          ? "اوپر والا بٹن"
          : "Top button"
        : labels[spot][l];
  const coord = points[spot] || points.screen;
  if (!coord || pic === "guide") return null;
  const left = coord[0] > 50;
  return (
    <>
      <ActionOverlay d={d} points={points} issue={issue} pic={pic} />
      <div
        className="focus-cue"
        data-wet={isWet}
        data-side={left ? "left" : "right"}
        style={pos(coord)}
      >
        <span className="aim" />
        <div dir={l ? "rtl" : "ltr"}>
          {Badge && <Badge size={15} />} {label}
        </div>
      </div>
    </>
  );
}
export function Spatial({ d, l, pic, issue, start }: Props) {
  const unit = d.entry ? d : defaultPhone;
  const id = unit.entry!.docs[0];
  const [first, spot] = target(pic, issue);
  const [pose, set] = useState<Pose>(first);
  const [part, inspect] = useState<Spot>();
  const views = (
    first === "port"
      ? ["port", "front", "inside", "exploded"]
      : ["front", "back", "inside", "exploded"]
  ) as Pose[];
  const coords =
    (anchors as Record<string, Partial<Record<Pose, Points>>>)[String(id)]?.[
      pose
    ] ?? {};
  const [live, show] = useState(false);
  const [busy, working] = useState(false);
  const spinning = useRef(false);
  const [fallback, lite] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    rig = useRef<Rig | null>(null),
    frame = useRef(0);
  const angles = useRef([0, 0]),
    drag = useRef<Orbit | null>(null);
  const alive = useRef(false),
    wanted = useRef(false),
    loading = useRef(false);
  const view = useRef(pose);
  useEffect(() => {
    alive.current = true;
    const el = canvas.current;
    const lost = () => {
      lite(true);
      show(false);
      wanted.current = false;
    };
    el?.addEventListener("webglcontextlost", lost);
    return () => {
      el?.removeEventListener("webglcontextlost", lost);
      alive.current = false;
      cancelAnimationFrame(frame.current);
      rig.current?.dispose();
      rig.current = null;
    };
  }, []);
  function reset(p = pose) {
    spinning.current = false;
    wanted.current = false;
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    angles.current = [0, 0];
    drag.current = null;
    view.current = p;
    show(false);
    set(p);
    inspect(undefined);
  }
  function cycle(step: number) {
    reset(
      views[(views.indexOf(view.current) + step + views.length) % views.length],
    );
  }
  function spin() {
    if (live || busy) {
      reset();
      return;
    }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void rotate(0.78);
      return;
    }
    spinning.current = true;
    void rotate(0.015);
  }
  function paint() {
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      if (!rig.current || !wanted.current) return;
      rig.current.render(view.current, angles.current[0], angles.current[1]);
      show(true);
      if (spinning.current) {
        const start = performance.now();
        const run = (time: number) => {
          frame.current = 0;
          if (!rig.current || !wanted.current || !spinning.current) return;
          const f = Math.min(1, (time - start) / 4600);
          if (f >= 1 || document.hidden) {
            reset(view.current);
            return;
          }
          angles.current = [
            2 * Math.PI * (f - Math.sin(f * 2 * Math.PI) * 0.12),
            Math.sin(f * 2 * Math.PI) * 0.11,
          ];
          rig.current.render(
            view.current,
            ...(angles.current as [number, number]),
          );
          frame.current = requestAnimationFrame(run);
        };
        frame.current = requestAnimationFrame(run);
      }
    });
  }
  async function rotate(delta: number, pitch = 0) {
    inspect(undefined);
    if (fallback || limitedDevice()) {
      lite(true);
      cycle(delta > 0 ? 1 : -1);
      return;
    }
    angles.current = [delta, pitch];
    wanted.current = true;
    if (rig.current) {
      paint();
      return;
    }
    if (loading.current) return;
    loading.current = true;
    working(true);
    try {
      const el = canvas.current!;
      const gl = el.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!gl) throw Error();
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      if (
        ext &&
        /llvmpipe|swiftshader|software rasterizer/i.test(
          gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        )
      )
        throw Error();
      const renderModule = await import("./rig");
      if (!alive.current || !wanted.current) return;
      rig.current = renderModule.makeRig(el, unit.name);
      paint();
    } catch {
      if (alive.current && wanted.current) {
        lite(true);
        cycle(delta > 0 ? 1 : -1);
      }
    } finally {
      loading.current = false;
      if (alive.current) working(false);
    }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    if (!start || e.pointerId !== start.pointer) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) < 7) return;
    if (fallback || limitedDevice()) {
      if (Math.abs(dx) > 38) {
        lite(true);
        cycle(dx < 0 ? 1 : -1);
      }
      return;
    }
    void rotate(
      start.yaw + (dx / e.currentTarget.clientWidth) * Math.PI * 2,
      Math.max(
        -0.52,
        Math.min(0.52, start.pitch + (e.clientY - start.y) * 0.005),
      ),
    );
  }
  const tip = (key: Spot) =>
    key === "side" && unit.top
      ? l
        ? "اوپر والا بٹن"
        : "Top button"
      : key === "port" && d.entry
        ? unit.port
        : labels[key][l];
  const selectedIssue = part && labels[part][2];
  const selectedPath =
    selectedIssue === "touch" && !unit.touch ? "buttons" : selectedIssue;
  const current = pic && pose === first && !live;
  return (
    <div
      className="spatial-view"
      data-pose={pose}
      data-live={live}
      data-check={!!pic}
    >
      <div
        dir="ltr"
        className="orbit-field"
        onPointerDown={(e) => {
          if (
            e.button !== 0 ||
            !e.isPrimary ||
            (e.target as Element).closest("button")
          )
            return;
          if (spinning.current) {
            spinning.current = false;
            cancelAnimationFrame(frame.current);
            frame.current = 0;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            yaw: angles.current[0],
            pitch: angles.current[1],
            pointer: e.pointerId,
          };
        }}
        onPointerMove={move}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={() => (drag.current = null)}
      >
        <Image
          unoptimized
          key={pose}
          className="render-still"
          width={1092}
          height={700}
          src={renderPath(id, pose)}
          alt={unit.name + " · " + planes[pose][l]}
          draggable={false}
        />
        <canvas width={936} height={600} ref={canvas} aria-hidden="true" />
        {!live &&
          !pic &&
          spots[pose].map(
            (s) =>
              coords[s] && (
                <button
                  key={s}
                  className="part-pin"
                  data-part={s}
                  style={pos(coords[s]!)}
                  onClick={() => inspect(part === s ? undefined : s)}
                  aria-label={tip(s)}
                  aria-pressed={part === s}
                >
                  <span>
                    <Plus size={14} strokeWidth={2.4} />
                  </span>
                </button>
              ),
          )}
        {current && (
          <VisualCue
            pic={pic}
            issue={issue}
            spot={spot}
            points={coords}
            d={unit}
            l={l}
          />
        )}
      </div>
      {part && selectedPath && (
        <div className="part-card">
          <button className="part-jump" onClick={() => start(selectedPath)}>
            <strong>{tip(part)}</strong>
            <span>
              {l ? "جانچ شروع کریں" : "Start check"}
              <ChevronRight size={16} />
            </span>
          </button>
          <button
            onClick={() => inspect(undefined)}
            aria-label={l ? "بند کریں" : "Close"}
          >
            <X size={17} />
          </button>
        </div>
      )}
      <button
        className="orbit-switch"
        aria-busy={busy}
        aria-label={
          live
            ? l
              ? "اصل زاویہ"
              : "Reset angle"
            : fallback
              ? l
                ? "اگلا منظر"
                : "Next view"
              : l
                ? "فون گھمائیں"
                : "Rotate phone"
        }
        onClick={spin}
      >
        {live ? (
          <RotateCcw size={19} />
        ) : fallback ? (
          <ChevronRight size={20} />
        ) : (
          <Rotate3D size={21} />
        )}
      </button>
      <div
        className="pose-tabs"
        role="group"
        aria-label={l ? "فون کے مناظر" : "Phone views"}
      >
        {views.map((v) => {
          const Glyph = planes[v][2];
          return (
            <button
              type="button"
              key={v}
              data-view={v}
              aria-pressed={v === pose}
              onClick={() => reset(v)}
            >
              <Glyph size={16} />
              {l ? planes[v][1] : planes[v][0]}
            </button>
          );
        })}
      </div>
    </div>
  );
}
