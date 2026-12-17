import Image from "next/image";
import {
  useRef,
  useState,
  useEffect,
  useSyncExternalStore,
  type PointerEvent,
  type CSSProperties,
} from "react";
import { ChevronDown, MoveHorizontal } from "lucide-react";
import { services, urNumber } from "./content";
import { WhatsAppIcon } from "./Details";
import { PlaybackDial, usePlaybackArea } from "./Playback";
import { ServicePicker } from "./ServicePicker";
import { RepairNote } from "./RepairNote";
import { limitedDevice } from "./media";
import type { createStage } from "./stage";

function subscribeToNavigation(update: () => void) {
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
}
function linkedRepair() {
  const slug = new URLSearchParams(window.location.search).get("repair");
  return services.findIndex((s) => s.slug === slug);
}

export function useExplorer() {
  const linked = useSyncExternalStore(
    subscribeToNavigation,
    linkedRepair,
    () => -1,
  );
  const [choice, choose] = useState<number>();
  return { pose: choice ?? linked, choose };
}

const count = services.length;
const intervalMs = 2000;
const number = (n: number) => String(n).padStart(2, "0");
const wrap = (n: number) => (n + count) % count;

const compactQuery = "(max-width: 740px)";
function subscribeToWidth(update: () => void) {
  const query = matchMedia(compactQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
function useCompactImages() {
  return useSyncExternalStore(
    subscribeToWidth,
    () => matchMedia(compactQuery).matches || limitedDevice(),
    () => true,
  );
}

function poseImage(id: number, compact: boolean) {
  if (!compact) return "/lab/pose" + id + ".webp";
  return id === 0 ? "/lab/exploded.webp" : "/lab/mobile-" + id + ".webp";
}

// The canvas and stills always have the same aspect ratio and camera.
// This keeps each label attached to the same component in both renderers.
function Model({ index, playing }: { index: number; playing: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [live, setLive] = useState(false);
  const target = useRef(index);
  const go = useRef<(index: number) => void>(() => {});
  const [seen, warm] = useState(false);
  useEffect(() => {
    const el = canvas.current!;
    let rig: ReturnType<typeof createStage> | undefined,
      dead = false,
      timer: ReturnType<typeof setTimeout> | undefined;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0,
      shown = target.current,
      visible = false;
    const still = () => {
      delete el.dataset.moving;
      cancelAnimationFrame(frame);
      shown = target.current;
      rig?.render(shown, shown, 1);
    };
    const size = () => {
      if (!rig || !visible || !el.clientWidth) return;
      const w = Math.min(Math.ceil(el.clientWidth * devicePixelRatio), 1000);
      rig.resize(w, (w * 1074) / 1256, 1);
      still();
    };
    const resize = new ResizeObserver(size);
    const stop = () => {
      delete el.dataset.moving;
      ob.disconnect();
      cancelAnimationFrame(frame);
      resize.disconnect();
      rig?.dispose();
      rig = undefined;
      if (!dead) setLive(false);
    };
    const boot = async () => {
      if (dead || rig || !visible || motion.matches || limitedDevice()) return;
      try {
        const gl = el.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        if (!gl) return;
        // Software rendering is much slower than the pre-rendered views.
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        if (
          ext &&
          /swiftshader|llvmpipe|software rasterizer/i.test(
            gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
          )
        )
          return;
        const mod = await import("./stage");
        if (dead || !visible || rig) return;
        rig = mod.createStage(el);
        size();
        resize.observe(el);
        setLive(true);
      } catch {
        stop();
      }
    };
    const ob = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio > 0.2;
        clearTimeout(timer);
        if (!visible) {
          cancelAnimationFrame(frame);
          return;
        }
        warm(true);
        if (rig) size();
        else timer = setTimeout(boot, 450);
      },
      { threshold: [0, 0.25] },
    );
    ob.observe(el);
    const preheat = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          warm(true);
          preheat.disconnect();
        }
      },
      { rootMargin: "230px" },
    );
    preheat.observe(el);
    el.addEventListener("webglcontextlost", stop);
    go.current = (next) => {
      const from = shown;
      cancelAnimationFrame(frame);
      if (!rig || motion.matches || !visible || from === next) {
        still();
        return;
      }
      el.dataset.moving = "true";
      const start = performance.now();
      let last = start,
        slow = 0;
      const tick = (t: number) => {
        if (!rig) return;
        const x = Math.min(1, Math.max(0, (t - start) / 620));
        const blend = x * x * x * (10 + x * (6 * x - 15));
        if (t - last > 85 && ++slow >= 2) {
          stop();
          return;
        }
        last = t;
        rig.render(from, next, blend);
        shown = x > 0.5 ? next : from;
        if (x < 1) frame = requestAnimationFrame(tick);
        else delete el.dataset.moving;
      };
      frame = requestAnimationFrame(tick);
    };
    return () => {
      dead = true;
      ob.disconnect();
      preheat.disconnect();
      clearTimeout(timer);
      el.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, []);
  useEffect(() => {
    target.current = index;
    go.current(index);
  }, [index]);
  const [prior, keep] = useState<number>();
  // WebKit reuses an already-decoded picture when reversing direction.
  // Track each loaded view instead of expecting another load event on return.
  const [ready, loaded] = useState<number[]>([]);
  const compact = useCompactImages();
  // Warm one upcoming view only, and never while offscreen or in WebGL.
  useEffect(() => {
    if (!seen || live || !playing) return;
    const image = new window.Image();
    image.fetchPriority = "low";
    image.decoding = "async";
    image.src = poseImage(wrap(index + 1), compact);
  }, [seen, live, playing, index, compact]);
  const [last, setLast] = useState(index);
  if (index !== last) {
    if (ready.includes(last)) keep(last);
    setLast(index);
  }
  const image = (id: number, old: boolean) => (
    <picture
      key={id}
      className={old ? "former-pose" : "current-pose"}
      data-ready={ready.includes(id)}
    >
      <Image
        src={poseImage(id, compact)}
        alt=""
        width={1256}
        height={1074}
        draggable={false}
        loading="eager"
        onLoad={() => loaded((ids) => (ids.includes(id) ? ids : [...ids, id]))}
      />
    </picture>
  );
  return (
    <div className="specimen" aria-hidden="true" data-live={live}>
      {seen &&
        !live &&
        prior !== undefined &&
        prior !== index &&
        image(prior, true)}
      {seen && !live && image(index, false)}
      <canvas ref={canvas} />
    </div>
  );
}

export function Phone({
  l,
  pose,
  choose,
  open,
  blocked,
}: ReturnType<typeof useExplorer> & {
  l: number;
  open: (i: number) => void;
  blocked: boolean;
}) {
  // An automatic view is not a customer selection. Only an explicit choice
  // should set the category on a subsequent general repair request.
  const [automatic, advance] = useState<number | null>(null);
  const index = automatic ?? Math.max(0, pose);
  const service = services[index];
  const dir = l ? -1 : 1;
  const gesture = useRef<{
    x: number;
    y: number;
    t: number;
    id: number;
    dragging: boolean;
  } | null>(null);
  const blockClick = useRef(false);
  const [step, setStep] = useState(0);
  const [dragging, drag] = useState(false);
  const camera = useRef<HTMLDivElement>(null);
  const { active, reduced } = usePlaybackArea(camera);
  const [mode, setMode] = useState<"auto" | "play" | "pause">("auto");
  const enabled = mode === "play" || (mode === "auto" && !reduced && pose < 0);
  const [picking, setPicking] = useState(false);
  const playing = enabled && active && !blocked && !dragging && !picking;
  useEffect(() => {
    if (!playing) return;
    // Keep time independently of image decoding and the duration of the
    // preceding render. Offscreen and paused sessions get a fresh interval.
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      setStep(1);
      advance((view) => wrap((view ?? Math.max(0, pose)) + 1));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, pose, l]);
  function pause() {
    setMode("pause");
  }
  function select(i: number) {
    pause();
    advance(null);
    const next = wrap(i);
    if (index !== next)
      setStep(
        next === wrap(index + 1)
          ? 1
          : next === wrap(index - 1)
            ? -1
            : Math.sign(next - index),
      );
    choose(next);
  }
  function start(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    blockClick.current = false;
    gesture.current = {
      x: e.clientX,
      y: e.clientY,
      t: e.timeStamp,
      id: e.pointerId,
      dragging: false,
    };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || e.pointerId !== g.id) return;
    const dx = e.clientX - g.x,
      dy = e.clientY - g.y;
    if (!g.dragging) {
      if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 7) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < 9) return;
      pause();
      g.dragging = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      drag(true);
    }
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      e.currentTarget.style.setProperty(
        "--shift",
        Math.tanh(dx / 150) * 46 + "px",
      );
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (e.type === "lostpointercapture" && e.target !== e.currentTarget) return;
    const g = gesture.current;
    if (!g || e.pointerId !== g.id) return;
    gesture.current = null;
    drag(false);
    const dx = e.clientX - g.x;
    const el = e.currentTarget;
    el.style.removeProperty("--shift");
    if (!g.dragging) return;
    blockClick.current = true;
    if (
      e.type === "pointerup" &&
      (Math.abs(dx) > Math.min(56, el.clientWidth * 0.12) ||
        (Math.abs(dx) > 20 && Math.abs(dx) / (e.timeStamp - g.t) > 0.35))
    ) {
      select(index - Math.sign(dx) * dir);
    }
  }
  const playbackLabel = enabled
    ? l
      ? "مرمت کی جھلکیاں روکیں"
      : "Pause repair tour"
    : l
      ? "مرمت کی جھلکیاں چلائیں"
      : "Play repair tour";
  const hint = l ? "انگلی سے آگے پیچھے کریں" : "Swipe to explore";
  const label = l ? "مرمت کی قسم منتخب کریں" : "Choose a repair";
  return (
    <section
      className="repair-tour"
      id="services"
      aria-labelledby="repair-title"
      data-playing={playing}
      onFocusCapture={(e) => {
        if (!e.target.closest(".tour-play")) pause();
      }}
      style={{ "--step-dir": step * dir, "--position": index } as CSSProperties}
      onKeyDown={(e) => {
        if (e.target instanceof HTMLInputElement) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          select(index + (e.key === "ArrowRight" ? dir : -dir));
        }
      }}
    >
      <div className="tour-inner page-width">
        <div className="tour-head">
          <h2 className="display" id="repair-title">
            {l ? "آئی فون کی مرمت" : "Repair explorer"}
          </h2>
          <span className="tour-count mono" dir="ltr">
            <b>{l ? urNumber(number(index + 1)) : number(index + 1)}</b> /{" "}
            {l ? urNumber(number(count)) : number(count)}
          </span>
        </div>
        <div
          className="tour-device"
          dir="ltr"
          data-dragging={dragging}
          data-moved={step !== 0}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          onClickCapture={(e) => {
            pause();
            if (e.detail && blockClick.current) {
              e.stopPropagation();
              blockClick.current = false;
            }
          }}
        >
          <div ref={camera} className="device-camera" data-pose={index}>
            <Model index={index} playing={playing} />
            <RepairNote key={index} index={index} l={l} />
          </div>
          <span
            className="swipe-tip"
            dir={l ? "rtl" : "ltr"}
            aria-hidden="true"
          >
            <MoveHorizontal size={19} />
            <span className="finger-hint">{hint}</span>
            <span className="mouse-hint">
              {l ? "دائیں بائیں کھینچیں" : "Drag to explore"}
            </span>
          </span>
        </div>
        <div className="tour-track">
          <div className="tour-rail">
            <div className="tour-ticks" aria-hidden="true">
              {services.map((s, i) => (
                <i key={s.slug} data-past={i <= index} />
              ))}
            </div>
            <input
              type="range"
              onPointerDown={pause}
              min={0}
              max={count - 1}
              step={1}
              value={index}
              aria-label={label}
              aria-valuetext={
                l
                  ? service.title[l] +
                    "، " +
                    urNumber(count) +
                    " میں سے " +
                    urNumber(index + 1)
                  : service.title[l] + ", " + (index + 1) + " / " + count
              }
              onChange={(e) => select(+e.currentTarget.value)}
            />
          </div>
          <PlaybackDial
            className="tour-play"
            label={playbackLabel}
            toggle={() => setMode(enabled ? "pause" : "play")}
            enabled={enabled}
            playing={playing}
            duration={intervalMs}
            cycle={index + "-" + l}
          />
        </div>
        <div className="tour-info">
          <div className="tour-picker">
            {services.map((s, i) => (
              <h3 aria-hidden={index !== i} key={s.slug}>
                {s.title[l]}
                <ChevronDown size={20} />
              </h3>
            ))}
            <button
              className="service-trigger"
              type="button"
              aria-haspopup="dialog"
              aria-expanded={picking}
              aria-label={
                l
                  ? service.title[l] + "، مرمت کی قسم تبدیل کریں"
                  : service.title[l] + ", choose a repair"
              }
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                setPicking(true);
              }}
            />
          </div>
          {picking && (
            <ServicePicker
              l={l}
              index={index}
              close={() => setPicking(false)}
              select={(i) => {
                select(i);
                setPicking(false);
              }}
            />
          )}
          <div
            className="tour-descriptions"
            aria-live={playing ? "off" : "polite"}
            aria-atomic="true"
          >
            <span className="sr-only">
              {service.title[l]}
              {l ? "۔ " : ". "}
              {service.fix[l]}
            </span>
            {services.map((s, i) => (
              <p key={s.slug} aria-hidden={index !== i}>
                {s.detail[l]}
              </p>
            ))}
          </div>
          <button
            className="pill primary"
            onPointerDown={pause}
            onClick={() => {
              pause();
              open(index);
            }}
          >
            {l ? "اس مرمت کے بارے میں پوچھیں" : "Ask about this repair"}
            <WhatsAppIcon />
          </button>
        </div>
      </div>
    </section>
  );
}
