import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Expand,
  Minus,
  Play,
  Plus,
  X,
} from "lucide-react";
import { useModalDialog } from "../Details";
import { asset, thumbnail } from "./ModelPicker";
import type { Device } from "./device";
import type { Picture } from "./paths";
import { defaultPhone, guideFigures, type Figure } from "./artwork";
import urParts from "./parts-ur.json";
import { partTitle } from "./chapterNames";
import { urNumber } from "../content";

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
  return (
    <Image
      unoptimized
      width={880}
      height={880}
      className="figure-image"
      alt={small ? "" : name + " · " + fig.title[l]}
      src={small ? thumbnail(fig.image) : asset(fig.image)}
      fetchPriority={small ? "low" : "auto"}
      draggable={false}
    />
  );
}

function StepsFilm({ fig, l }: { fig: Figure; l: number }) {
  const [started, play] = useState(false);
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
  screen: /^display(\/Multi-Touch)?( connector)?$/i,
  display: /^display(\/Multi-Touch)?( connector)?$/i,
  glass: /^display$|^back glass$/i,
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
  const selected = importantIndex(fig.parts, issue);
  const keyList = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    const list = keyList.current;
    const row = list?.querySelector<HTMLElement>('[data-related="true"]');
    if (list && row) {
      list.scrollTop +=
        row.getBoundingClientRect().top -
        list.getBoundingClientRect().top -
        (list.clientHeight - row.offsetHeight) / 2;
    }
  }, [fig.image, selected]);
  const label = fig.title[l];
  const n = (v: number) => (l ? urNumber(v) : v);
  function move(dir: number) {
    set((index + dir + figures.length) % figures.length);
    scale(false);
  }
  function magnify() {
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
              key={fig.image}
              ref={viewport}
              dir="ltr"
              data-zoomed={zoom}
              tabIndex={zoom ? 0 : undefined}
            >
              {fig.video ? (
                <StepsFilm fig={fig} l={l} />
              ) : (
                <button
                  className="zoom-surface"
                  type="button"
                  onClick={magnify}
                  tabIndex={-1}
                  aria-label={label}
                >
                  <FigureImage fig={fig} l={l} model={model} />
                </button>
              )}
            </div>
            {!fig.video && (
              <button
                className="zoom-toggle"
                aria-pressed={zoom}
                onClick={magnify}
                aria-label={l ? "تصویر بڑی کریں" : "Zoom image"}
              >
                {zoom ? <Minus /> : <Plus />}
              </button>
            )}
          </div>
          {fig.parts && (
            <div className="atlas-key">
              <h4>
                {l ? "خاکے میں پرزوں کے نمبر" : "Parts key"}
                <span>{n(fig.parts.length)}</span>
              </h4>
              <ol ref={keyList} key={fig.image} tabIndex={0}>
                {fig.parts.map((p, i) => (
                  <li key={i} data-related={i === selected}>
                    <b>{i + 1}</b>
                    <span className="component-terms">
                      {!!l && <strong lang="ur">{urLabel(p)}</strong>}
                      <span dir="ltr" lang="en">
                        {p}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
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
}: {
  d: Device;
  l: number;
  pic?: Picture;
  issue?: Picture;
}) {
  const figures = guideFigures(d, pic, issue, partTitle);
  const [index, set] = useState(0);
  const [full, show] = useState(false);
  const active = figures[index] ?? figures[0];
  const model = d.name || defaultPhone.name;
  const part = importantIndex(active.parts, issue);
  const strip = useRef<HTMLDivElement>(null);
  function select(i: number) {
    set(i);
    const button = strip.current?.children[i] as HTMLElement | undefined;
    button?.scrollIntoView({
      behavior: "instant",
      block: "nearest",
      inline: "nearest",
    });
  }
  return (
    <div className="check-art" data-active={!!pic} data-kind={active.mode}>
      <div className="check-stage">
        <div className="plate-bar">
          <FigureCaption fig={active} example={!d.entry} name={model} l={l} />
          <button
            type="button"
            className="expand-figure"
            aria-haspopup="dialog"
            aria-label={l ? "تصویر بڑی کر کے دیکھیں" : "Expand figure"}
            onClick={() => show(true)}
          >
            <Expand size={17} />
          </button>
        </div>
        {active.video ? (
          <StepsFilm key={active.image} fig={active} l={l} />
        ) : (
          <button
            className="open-figure"
            aria-label={l ? "تفصیل دیکھیں" : "Inspect " + active.title[l]}
            onClick={() => show(true)}
            aria-haspopup="dialog"
          >
            <span className="photo-field" key={active.image}>
              <FigureImage fig={active} model={model} l={l} />
            </span>
          </button>
        )}
        <div className="figure-foot">
          <div className="figure-title" aria-live="polite">
            <small className="mono" dir="ltr">
              FIG. {String(index + 1).padStart(2, "0")}
            </small>
            <b>{active.title[l]}</b>
          </div>
          {active.parts && (
            <button className="open-key" onClick={() => show(true)}>
              {part >= 0 ? (
                <>
                  <b>{part + 1}</b>
                  <span dir={l ? "rtl" : "ltr"}>
                    {l ? urLabel(active.parts[part]) : active.parts[part]}
                  </span>
                </>
              ) : l ? (
                "پرزوں کی فہرست"
              ) : (
                "Parts key"
              )}
              <ArrowUpRight size={15} />
            </button>
          )}
        </div>
      </div>
      {figures.length > 1 && (
        <div
          className="figure-tabs"
          ref={strip}
          role="group"
          aria-label={l ? "تصاویر اور خاکے" : "Photos and diagrams"}
        >
          {figures.map((fig, i) => (
            <button
              key={fig.image}
              type="button"
              aria-pressed={i === index}
              onClick={() => select(i)}
              title={fig.title[l]}
            >
              <span>
                <FigureImage fig={fig} small model={model} l={l} />
              </span>
              {fig.title[l]}
            </button>
          ))}
        </div>
      )}
      {full && (
        <Lightbox
          figures={figures}
          start={index}
          l={l}
          issue={issue}
          model={model}
          isExample={!d.entry}
          close={() => show(false)}
        />
      )}
    </div>
  );
}
