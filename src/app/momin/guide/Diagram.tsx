import type { DuoCue } from "./orbit";
import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  Box,
  Minus,
  Play,
  Plus,
  X,
} from "lucide-react";
import { useModalDialog } from "../Details";
import { modelFacts } from "./catalog";
import { asset, thumbnail } from "./ModelPicker";
import { device, type Device } from "./device";
import type { Picture } from "./paths";
import { defaultPhone, guideFigures, type Figure } from "./artwork";
import urParts from "./parts-ur.json";
import { partTitle } from "./chapterNames";
import { PartDiagram, partAt } from "./PartDiagram";
import type { Pose } from "./rig";
import { Spatial } from "./Spatial";
import { urNumber } from "../content";

// Frame the phone rather than the white margins in a store photograph.
// Native dimensions are retained so magnification uses the original pixels.
const crops: Record<string, [number, number, string]> = {
  cover: [2880, 1520, "1265 128 950 1262"],
  rear: [1200, 1200, "374 298 452 606"],
  open: [2880, 1520, "1128 166 1594 1188"],
  hinge: [2880, 1520, "1164 152 1506 1368"],
  edge: [1448, 1080, "524 240 400 600"],
  angle: [1448, 1080, "405 55 640 1000"],
  detail: [1448, 1080, "370 220 708 640"],
  "detail-301285": [1448, 1080, "310 241 820 598"],
  "detail-301076": [1448, 1080, "310 241 820 598"],
  "detail-301046": [1448, 1080, "315 241 820 598"],
  "detail-301045": [1448, 1080, "315 241 820 598"],
  "detail-301318": [1448, 1080, "250 0 948 1080"],
};
function photoFrame(key: string) {
  return crops[key] ?? crops[key.split("-")[0]];
}

const captions: Record<DuoCue, [string, string]> = {
  cover: ["5.4″ Cover Display", "بیرونی اسکرین · ۵٫۴ انچ"],
  inner: ["7.6″ Inner Display", "اندرونی اسکرین · ۷٫۶ انچ"],
  camera: ["Dual Rear Cameras", "دو پچھلے کیمرے"],
  cells: ["Dual Batteries", "دو بیٹریاں"],
  layers: ["Exploded View", "پرزوں کا خاکہ"],
};

function FigureImage({
  fig,
  l,
  small = false,
  model,
}: {
  fig: Figure;
  l: number;
  small?: boolean;
  model: string;
}) {
  const name = fig.mode === "example" || fig.mode === "video" ? "Apple" : model;
  const frame = fig.mode === "photo" ? photoFrame(fig.image) : undefined;
  if (frame) {
    // Draw the small local preview immediately while the zoomable asset
    // decodes. Use the same composition in the strip and at full size.
    const sources = [thumbnail(fig.image)];
    if (!small) sources.push(asset(fig.image));
    return (
      <svg
        className="figure-image"
        viewBox={frame[2]}
        role="img"
        aria-hidden={small}
        aria-label={small ? undefined : name + " · " + fig.title[l]}
      >
        {sources.map((src) => (
          <image
            key={src}
            href={src}
            width={frame[0]}
            height={frame[1]}
            preserveAspectRatio="none"
          />
        ))}
      </svg>
    );
  }
  return (
    <Image
      unoptimized
      width={880}
      height={880}
      className="figure-image"
      alt={small ? "" : name + " · " + fig.title[l]}
      src={small ? thumbnail(fig.image) : asset(fig.image)}
      fetchPriority={small ? "low" : "high"}
      loading={small ? "lazy" : "eager"}
      style={
        !small && fig.mode === "photo"
          ? {
              background: `center / contain no-repeat url("${thumbnail(fig.image)}")`,
            }
          : undefined
      }
      draggable={false}
    />
  );
}

function StepsFilm({ fig, l }: { fig: Figure; l: number }) {
  const [started, play] = useState(true);
  return started ? (
    <video
      controls
      autoPlay
      playsInline
      muted
      aria-label={fig.title[l]}
      poster={asset(fig.image)}
      src={fig.video}
      onEnded={() => play(false)}
    />
  ) : (
    <button
      type="button"
      className="procedure-film"
      onClick={() => play(true)}
      aria-label={l ? "ویڈیو چلائیں" : "Play Apple restart video"}
    >
      <FigureImage fig={fig} l={l} model="" />
      <span>
        <Play size={18} fill="currentColor" />
        {l ? "ویڈیو دیکھیں" : "Play clip"} <small>{l ? "۸ سیکنڈ" : "8s"}</small>
      </span>
    </button>
  );
}

const matchPart: Partial<Record<Picture, RegExp>> = {
  charge: /^(Lightning|USB-C) connector/i,
  alert: /^(Lightning|USB-C) connector/i,
  water: /^(Lightning|USB-C) connector/i,
  camera: /^cameras?$/i,
  flash: /^cameras?$/i,
  battery: /^battery( [12])?( \(|$)/i,
  power: /^battery( [12])?( \(|$)/i,
  limit: /^battery( [12])?( \(|$)/i,
  screen: /^(inner |outer )?display(\/Multi-Touch)?( connector)?$/i,
  display: /^(inner |outer )?display(\/Multi-Touch)?( connector)?$/i,
  glass: /^(inner |outer )?display$|^back glass$/i,
  speaker: /^(top |bottom )?speaker$/i,
  mic: /microphones?$/i,
  haptic: /^taptic engine$/i,
  sim: /^sim assembly|^sim reader/i,
  face: /^(TrueDepth camera( assembly)?|front camera)$/i,
  touch: /^Home button\/Touch ID sensor$/i,
  sensor: /ambient light|proximity/i,
};
function urLabel(part: string) {
  return urParts[part as keyof typeof urParts] ?? part;
}
function importantIndex(parts: string[] | undefined, issue?: Picture) {
  const pattern = issue && matchPart[issue];
  return pattern && parts ? parts.findIndex((p) => pattern.test(p)) : -1;
}

function FigureCaption({
  fig,
  example,
  l,
  name,
}: {
  fig: Figure;
  example: boolean;
  l: number;
  name: string;
}) {
  const standard = fig.mode === "video" || fig.mode === "example";
  return (
    <span className="fig-credit">
      {standard ? (
        <>
          {!example && <bdi dir="ltr">{name} · </bdi>}
          {l ? "ایپل کی مثال" : "Apple example"}
        </>
      ) : (
        <>
          {" "}
          {example && (l ? "مثال · " : "Example · ")}
          <bdi dir="ltr">{name}</bdi>
        </>
      )}
    </span>
  );
}

export function Lightbox({
  figures,
  start,
  l,
  model,
  isExample,
  issue,
  close,
}: {
  figures: Figure[];
  start: number;
  l: number;
  model: string;
  isExample: boolean;
  issue?: Picture;
  close: () => void;
}) {
  const dialog = useModalDialog();
  const [index, set] = useState(start);
  const fig = figures[index];
  const [zoom, scale] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const [part, focusPart] = useState(-1);
  const selected = part >= 0 ? part : importantIndex(fig.parts, issue);
  const focused = part >= 0;
  const revealRow = useRef(true);
  const keyList = useRef<HTMLOListElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  useLayoutEffect(() => {
    const tab = strip.current?.children[index] as HTMLElement | undefined;
    tab?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "instant",
    });
  }, [index]);
  useLayoutEffect(() => {
    if (!revealRow.current) {
      revealRow.current = true;
      return;
    }
    const list = keyList.current;
    const row = list?.querySelector<HTMLElement>('[data-related="true"]');
    if (list && row) {
      list.scrollTop +=
        row.getBoundingClientRect().top -
        list.getBoundingClientRect().top -
        (list.clientHeight - row.offsetHeight) / 2;
    }
  }, [fig.image, selected, part]);
  const label = fig.title[l];
  const facts =
    (fig.mode === "model" || fig.mode === "photo") && modelFacts(model);
  const n = (v: number) => (l ? urNumber(v) : v);
  function goTo(next: number) {
    // Printed numbers vary between views. Follow a named part only when
    // the destination shows the same component in this model's manual.
    const name = fig.parts?.[part];
    const target =
      name && next !== index ? figures[next].parts?.indexOf(name) : undefined;
    revealRow.current = true;
    focusPart(target ?? -1);
    scale(false);
    set(next);
  }
  function move(dir: number) {
    goTo((index + dir + figures.length) % figures.length);
  }
  function locate(i: number, fromDiagram = false) {
    if (i === part) {
      focusPart(-1);
      return;
    }
    revealRow.current = fromDiagram;
    scale(false);
    focusPart(i);
  }
  function magnify() {
    if (focused) {
      focusPart(-1);
      return;
    }
    scale(!zoom);
    requestAnimationFrame(() => {
      const el = viewport.current;
      if (!el) return;
      el.scrollTop = zoom ? 0 : (el.scrollHeight - el.clientHeight) / 2;
      el.scrollLeft = zoom ? 0 : (el.scrollWidth - el.clientWidth) / 2;
    });
  }
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      className="atlas-dialog"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onKeyDown={(e) => {
        if (zoom || e.target instanceof HTMLVideoElement) return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          move((e.key === "ArrowLeft" ? -1 : 1) * (l ? -1 : 1));
        }
      }}
    >
      <div className="atlas-inner" data-indexed={!!fig.parts}>
        <div className="atlas-header">
          <div aria-live="polite">
            <FigureCaption fig={fig} example={isExample} name={model} l={l} />
            <h3>{label}</h3>
          </div>
          <button
            className="sheet-dismiss"
            onClick={close}
            aria-label={l ? "بند کریں" : "Close image"}
          >
            <X size={20} />
          </button>
        </div>
        <div className="atlas-layout">
          <div className="atlas-view" data-kind={fig.mode}>
            <div
              className="atlas-scroll"
              onTouchStart={(e) => {
                const t = e.touches[0];
                swipe.current =
                  !zoom && !fig.video && e.touches.length === 1
                    ? { x: t.clientX, y: t.clientY }
                    : null;
              }}
              onTouchCancel={() => (swipe.current = null)}
              onTouchEnd={(e) => {
                const from = swipe.current,
                  t = e.changedTouches[0];
                swipe.current = null;
                if (!from || !t || zoom || e.touches.length) return;
                const dx = t.clientX - from.x,
                  dy = t.clientY - from.y;
                if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.5)
                  move((dx < 0 ? 1 : -1) * (l ? -1 : 1));
              }}
              key={fig.image}
              ref={viewport}
              dir="ltr"
              data-zoomed={zoom}
              data-part={focused ? part + 1 : undefined}
              tabIndex={zoom ? 0 : undefined}
            >
              {fig.video ? (
                <StepsFilm fig={fig} l={l} />
              ) : (
                <button
                  className="zoom-surface"
                  type="button"
                  onClick={(event) => {
                    const hit = fig.parts ? partAt(event, fig.image) : -1;
                    if (hit >= 0) locate(hit, true);
                    else magnify();
                  }}
                  tabIndex={-1}
                  aria-label={label}
                >
                  <PartDiagram image={fig.image} part={part}>
                    <FigureImage fig={fig} l={l} model={model} />
                  </PartDiagram>
                </button>
              )}
            </div>
            {!fig.video && (
              <button
                className="zoom-toggle"
                aria-pressed={zoom || focused}
                onClick={magnify}
                aria-label={
                  zoom || focused
                    ? l
                      ? "پورا خاکہ دکھائیں"
                      : "Show full image"
                    : l
                      ? "تصویر بڑی کریں"
                      : "Zoom image"
                }
              >
                {zoom || focused ? <Minus /> : <Plus />}
              </button>
            )}
          </div>
          {fig.parts && (
            <div className="atlas-key">
              <h4>
                {l ? "خاکے میں پرزوں کے نمبر" : "Parts Key"}
                <span>{n(fig.parts.length)}</span>
              </h4>
              <ol ref={keyList} key={fig.image}>
                {fig.parts.map((p, i) => (
                  <li key={i} data-related={i === selected}>
                    <button
                      type="button"
                      aria-pressed={part === i}
                      onClick={() => locate(i)}
                    >
                      <b dir="ltr">{i + 1}</b>
                      <span className="component-terms">
                        {!!l && <strong lang="ur">{urLabel(p)}</strong>}
                        <span dir="ltr" lang="en">
                          {p}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
        {facts && (
          <div className="photo-specs">
            <span dir="ltr">
              {facts.display}
              <i />
              {facts.chip}
              <i />
              {device(model).port}
            </span>
          </div>
        )}
        {figures.length > 1 && (
          <div
            className="figure-tabs"
            ref={strip}
            role="group"
            aria-label={l ? "تصاویر اور خاکے" : "Photos and diagrams"}
          >
            {figures.map((item, i) => (
              <button
                key={item.image}
                type="button"
                aria-pressed={i === index}
                onClick={() => goTo(i)}
              >
                <span>
                  <FigureImage fig={item} small model={model} l={l} />
                </span>
                {item.title[l]}
              </button>
            ))}
          </div>
        )}
        <div className="atlas-end">
          {figures.length > 1 && (
            <div className="atlas-turn">
              <button
                onClick={() => move(-1)}
                aria-label={l ? "پچھلی تصویر" : "Previous image"}
              >
                <ArrowLeft size={18} />
              </button>
              <bdi dir="ltr">
                {n(index + 1)} / {n(figures.length)}
              </bdi>
              <button
                onClick={() => move(1)}
                aria-label={l ? "اگلی تصویر" : "Next image"}
              >
                <ArrowRight size={18} />
              </button>
            </div>
          )}
          <a href={fig.source} target="_blank" rel="noreferrer">
            {l ? "ایپل پر دیکھیں" : "View on Apple"}
            <ArrowUpRight size={16} />
          </a>
        </div>
      </div>
    </dialog>
  );
}

export function Diagram({
  d,
  l,
  pic,
  issue,
  start,
}: {
  d: Device;
  l: number;
  pic?: Picture;
  issue?: Picture;
  start: (id: Picture) => void;
}) {
  const figures = guideFigures(d, pic, issue, partTitle);
  const model = d.name || defaultPhone.name;
  const [full, show] = useState<number>();
  // The Duo starts with its photo tour. Other devices start inside when possible.
  // During a check, the symptom-specific figure or clip keeps priority.
  const inside = figures.findIndex((figure) =>
    figure.image.startsWith("inside-"),
  );
  const [view, pickView] = useState<Pose>();
  const [cue, setCue] = useState<DuoCue>();
  const preferred =
    view === "front"
      ? ["cover", "finish", "pair"]
      : view === "back"
        ? ["rear", "edge", "detail", "finish", "pair"]
        : view === "exploded"
          ? ["layersInner", "layers", "inside"]
          : ["inside"];
  // Preserve symptom-specific instructions. Only a deliberate change of
  // angle on the overview should override the default internal diagram.
  const first =
    pic || (d.duo && !view)
      ? 0
      : (preferred
          .map((key) => figures.findIndex((f) => f.image.startsWith(key + "-")))
          .find((i) => i >= 0) ?? 0);
  const preview = figures[first];
  const count = l ? urNumber(figures.length) : figures.length;
  const title =
    !pic && ((d.duo && !view) || (view && view !== "inside"))
      ? l
        ? "تصاویر دیکھیں"
        : "View Photos"
      : preview.mode === "map"
        ? l
          ? "اندر دیکھیں"
          : "See Inside"
        : l
          ? "تفصیل دیکھیں"
          : "View Details";
  const summary = preview.video
    ? l
      ? "ویڈیو اور تصاویر"
      : "Video & Photos"
    : figures.length === 1
      ? l
        ? "ایک تصویر"
        : "1 Photo"
      : inside >= 0
        ? count + (l ? " تصاویر اور خاکے" : " Photos & Diagrams")
        : count + (l ? " تصاویر" : " Photos");
  return (
    <div className="model-bench" data-active={!!pic}>
      <div className="inspect-top">
        <div>
          <Box size={16} />
          <bdi dir="ltr">{model}</bdi>
          {!d.entry ? <small>{l ? "مثال" : "Example"}</small> : null}
        </div>
        <button
          className="expand-figure"
          type="button"
          onClick={() => show(first)}
          aria-haspopup="dialog"
          aria-label={`${title} · ${summary} · ${model}`}
        >
          <span className="figure-preview" aria-hidden="true">
            <FigureImage fig={preview} l={l} small model={model} />
          </span>
          <span className="figure-action">
            {title}
            <span>{summary}</span>
          </span>
          <Maximize2 size={15} aria-hidden="true" />
        </button>
      </div>
      <Spatial
        d={d}
        l={l}
        pic={pic}
        issue={issue}
        start={start}
        onView={pickView}
        onCue={setCue}
      />
      <div className="inspect-note">
        {cue ? (
          <span key={cue} className="duo-caption">
            {captions[cue][l]}
          </span>
        ) : pic === "restart" && figures[0].video ? (
          <button className="clip-button" onClick={() => show(0)}>
            <Play fill="currentColor" size={12} />
            {l ? "بٹنوں کی ویڈیو · ۸ سیکنڈ" : "Watch button sequence · 8s"}
          </button>
        ) : (
          <span>
            {l
              ? "تھری ڈی خاکہ · اصل پرزوں کی ترتیب مختلف ہو سکتی ہے"
              : "3D illustration · Internal layout simplified"}
          </span>
        )}
      </div>
      {full !== undefined && (
        <Lightbox
          figures={figures}
          start={full}
          l={l}
          model={model}
          issue={issue}
          isExample={!d.entry}
          close={() => show(undefined)}
        />
      )}
    </div>
  );
}
