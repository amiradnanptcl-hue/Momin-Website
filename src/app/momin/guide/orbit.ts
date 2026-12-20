import { limitedDevice } from "../media";
import type { Pose } from "./rig";
import { makeTurntable } from "./turntable";
import { profile } from "./profiles";

export type OrbitState =
  | "ready"
  | "loading"
  | "closed"
  | "unfolding"
  | "revealing"
  | "turning"
  | "angled"
  | "error";
// Only change the caption at a chapter boundary, never on every frame.
export type DuoCue = "cover" | "inner" | "camera" | "cells" | "layers";
const duration: Record<Pose, number> = {
  front: 1850,
  back: 2100,
  inside: 2750,
  exploded: 4700,
  port: 0,
};
function chapter(pose: Pose, t: number): DuoCue {
  if (pose === "front") return "cover";
  if (pose === "back") return "camera";
  if (pose === "inside") return t < 0.34 ? "inner" : "cells";
  return t < 0.304 ? "cover" : t < 0.706 ? "inner" : "layers";
}
type Renderer = {
  render: (pose: Pose, yaw: number, pitch: number, opening?: number) => void;
  dispose: () => void;
};

// One controller per mounted phone. Async loads can finish after the user has
// opened a check, chosen another model or scrolled past the guide.
export function createOrbit(
  field: HTMLDivElement,
  name: string,
  id: number,
  home: boolean,
  initial: Pose,
  overview: boolean,
  notify: (s: OrbitState) => void,
  caption: (cue?: DuoCue) => void,
) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  // One hinged model for both touch and desktop, including the final poster.
  const fold = profile(name).layout === "fold";
  let state: OrbitState = "ready";
  let pose = initial,
    yaw = 0,
    pitch = 0;
  let frame = 0,
    timer = 0,
    generation = 0;
  let visible = false,
    disposed = false,
    interacted = false;
  let renderer: Renderer | undefined;
  let canvas: HTMLCanvasElement | undefined;
  let drag:
    | {
        id: number;
        x: number;
        y: number;
        yaw: number;
        pitch: number;
        moved: boolean;
      }
    | undefined;
  let lightweight =
    fold ||
    navigator.maxTouchPoints > 0 ||
    limitedDevice() ||
    !window.WebGL2RenderingContext;

  let lastCue: DuoCue | undefined;
  function cue(next?: DuoCue) {
    if (next === lastCue) return;
    lastCue = next;
    caption(next);
  }
  function update(next: OrbitState) {
    if (next !== "unfolding" && next !== "revealing") cue();
    if (state === next || disposed) return;
    state = next;
    notify(next);
  }
  function cancel() {
    ++generation;
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function settle() {
    cancel();
    yaw = pitch = 0;
    drag = undefined;
    update("ready");
  }
  function reset(next?: Pose) {
    interacted = true;
    pose = next ?? pose;
    settle();
    if (next && fold && overview && !reduce.matches && duration[next])
      void begin(false, true);
  }
  function release() {
    canvas?.removeEventListener("webglcontextlost", lost);
    renderer?.dispose();
    if (canvas) {
      // Return the bitmap immediately, especially when switching models in Safari.
      canvas.width = canvas.height = 1;
      canvas.remove();
    }
    renderer = canvas = undefined;
  }
  function lost() {
    const turning = state === "turning" || state === "loading";
    release();
    lightweight = true;
    settle();
    if (turning && !disposed && visible) void begin(true);
  }

  async function load() {
    const el = document.createElement("canvas");
    el.setAttribute("aria-hidden", "true");
    const width = Math.min(
      936,
      Math.max(
        468,
        Math.ceil(field.clientWidth * Math.min(2, devicePixelRatio)),
      ),
    );
    el.width = width;
    el.height = Math.round(width / 1.56);
    if (!lightweight) {
      const gl = el.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      if (!gl) throw Error("WebGL unavailable");
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      if (
        debug &&
        /llvmpipe|swiftshader|software rasterizer/i.test(
          gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
        )
      )
        throw Error("Software WebGL");
      if (
        !gl.getExtension("EXT_color_buffer_float") &&
        !gl.getExtension("EXT_color_buffer_half_float")
      )
        throw Error("No HDR render target");
      const mod = await import("./rig");
      if (disposed || gl.isContextLost()) throw Error("Context unavailable");
      el.dataset.renderer = "webgl";
      const screen = await mod.screenImage(id);
      if (disposed || gl.isContextLost()) throw Error("Context unavailable");
      return { el, driver: mod.makeRig(el, name, screen) };
    }
    el.dataset.renderer = "layers";
    return { el, driver: await makeTurntable(el, name, id, home) };
  }
  function failure(turning: boolean) {
    release();
    if (!lightweight) {
      lightweight = true;
      void begin(turning);
    } else {
      settle();
      update("error");
    }
  }
  // Keep the still and its hit targets until the first frame has been drawn.
  async function begin(turning: boolean, preview = false) {
    cancel();
    const token = generation;
    const intro = preview ? duration[pose] : 0;
    if (intro) update("closed");
    if (!renderer) {
      if (!intro) update("loading");
      try {
        const { el, driver } = await load();
        if (disposed || token !== generation) {
          driver.dispose();
          return;
        }
        canvas = el;
        renderer = driver;
        canvas.addEventListener("webglcontextlost", lost);
        field.appendChild(canvas);
      } catch {
        if (!disposed && token === generation) failure(turning);
        return;
      }
    }
    let start: number | undefined;
    const paint = (time: number) => {
      frame = 0;
      if (disposed || token !== generation || !renderer) return;
      if (document.hidden) {
        settle();
        return;
      }
      start ??= time;
      const elapsed = time - start;
      const opening = elapsed < intro;
      if (intro && !opening && !turning) {
        settle();
        return;
      }
      if (turning && !opening) {
        const t = (elapsed - intro) / 4600;
        if (t >= 1) {
          settle();
          return;
        }
        const phase = Math.PI * 2 * t;
        yaw = phase - Math.sin(phase) * 0.72;
        pitch = Math.sin(phase) * 0.065;
      }
      try {
        renderer.render(pose, yaw, pitch, opening ? elapsed / intro : 1);
      } catch {
        failure(turning);
        return;
      }
      if (opening) {
        cue(chapter(pose, elapsed / intro));
        update(pose === "exploded" ? "unfolding" : "revealing");
      } else update(turning ? "turning" : "angled");
      if (turning || opening) frame = requestAnimationFrame(paint);
    };
    frame = requestAnimationFrame(paint);
  }

  function toggle() {
    interacted = true;
    if (state === "ready" || state === "error") void begin(true);
    else settle();
  }
  function down(e: PointerEvent) {
    if (!e.isPrimary || e.button !== 0) return;
    if ((e.target as Element).closest("button")) {
      reset();
      return;
    }
    drag = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      moved: false,
    };
  }
  function move(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag = undefined;
        return;
      }
      drag.moved = true;
      interacted = true;
      if (e.pointerType === "mouse" && !field.hasPointerCapture(e.pointerId))
        field.setPointerCapture(e.pointerId);
      cancel();
      if (state === "loading") update("ready");
    }
    yaw = drag.yaw + (dx / field.clientWidth) * Math.PI * 2;
    pitch = Math.max(-0.52, Math.min(0.52, drag.pitch + dy * 0.005));
    if (state !== "loading" && !frame) void begin(false);
  }
  function up(e: PointerEvent) {
    if (drag?.id !== e.pointerId) return;
    if (!drag.moved && state !== "ready") reset();
    drag = undefined;
  }
  function endDrag() {
    drag = undefined;
  }
  // A single turn on arrival, then keep the markers still for inspection.
  // Never move an instruction diagram or a safety warning automatically.
  function enter() {
    if (
      !overview ||
      interacted ||
      reduce.matches ||
      document.hidden ||
      !visible
    )
      return;
    clearTimeout(timer);
    const unfold = fold && pose === "exploded";
    timer = window.setTimeout(
      () => {
        if (
          !drag &&
          !field.contains(document.activeElement) &&
          !document.querySelector("dialog[open]")
        )
          void begin(true, unfold);
      },
      unfold ? 0 : 700,
    );
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < 0.15) {
        visible = false;
        settle();
        if (lightweight) release();
      } else if (!visible && entry.intersectionRatio >= 0.5) {
        visible = true;
        enter();
      }
    },
    { threshold: [0, 0.15, 0.5] },
  );
  const hidden = () => {
    if (document.hidden) {
      settle();
      release();
    } else enter();
  };
  const motion = () => {
    if (reduce.matches) settle();
  };
  const focus = (event: FocusEvent) => {
    const target = event.target as Element;
    if (target.closest("dialog[open]") || field.contains(target)) settle();
  };
  observer.observe(field);
  document.addEventListener("visibilitychange", hidden);
  document.addEventListener("focusin", focus);
  reduce.addEventListener("change", motion);
  field.addEventListener("pointerdown", down);
  field.addEventListener("pointermove", move);
  field.addEventListener("pointerup", up);
  field.addEventListener("pointercancel", endDrag);
  return {
    toggle,
    reset,
    dispose() {
      disposed = true;
      cancel();
      observer.disconnect();
      document.removeEventListener("visibilitychange", hidden);
      document.removeEventListener("focusin", focus);
      reduce.removeEventListener("change", motion);
      field.removeEventListener("pointerdown", down);
      field.removeEventListener("pointermove", move);
      field.removeEventListener("pointerup", up);
      field.removeEventListener("pointercancel", endDrag);
      release();
    },
  };
}
