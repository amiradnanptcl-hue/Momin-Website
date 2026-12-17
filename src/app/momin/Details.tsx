import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  X,
  ArrowUpRight,
  ZoomIn,
  ZoomOut,
  Move,
} from "lucide-react";
import { TrainingMark } from "./Brand";
import { photos, services, urNumber } from "./content";

export const file = (name: string) => "/momin/" + name + ".jpeg";
export function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return (
    <Image
      className="whatsapp-icon"
      src="/studio/social/whatsapp.svg"
      width={size}
      height={size}
      alt=""
      unoptimized
    />
  );
}
export function Part({ index }: { index: number }) {
  const s = services[index];
  return (
    <Image
      src={"/studio/parts/" + s.art + ".webp"}
      width={176}
      height={176}
      alt=""
    />
  );
}
export function useModalDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = dialog.current!;
    const origin = document.activeElement as HTMLElement;
    const prev = document.body.style.overflow;
    el.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el.close();
      document.body.style.overflow = prev;
      origin?.focus({ preventScroll: true });
    };
  }, []);
  return dialog;
}

export function Overlay({
  children,
  close,
  lang,
  title,
  kind,
}: {
  children: ReactNode;
  close: () => void;
  lang: number;
  title: string;
  kind: string;
}) {
  const dialog = useModalDialog();
  return (
    <dialog
      ref={dialog}
      className={"overlay " + kind}
      onCancel={close}
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="dialog-inner">
        <button
          type="button"
          className="round close"
          onClick={close}
          aria-label={lang ? "بند کریں" : "Close"}
        >
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}

export function Viewer({
  lang,
  index,
  change,
}: {
  lang: number;
  index: number;
  change: (i: number) => void;
}) {
  const x = useRef(0);
  const next = (d: number) =>
    change((index + d + photos.length) % photos.length);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        const d = (e.key === "ArrowLeft" ? -1 : 1) * (lang ? -1 : 1);
        change((index + d + photos.length) % photos.length);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [change, index, lang]);
  return (
    <div
      className="viewer"
      onTouchStart={(e) => (x.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = x.current - e.changedTouches[0].clientX;
        if (Math.abs(dx) > 55) next(Math.sign(dx) * (lang ? -1 : 1));
      }}
    >
      <Image
        key={index}
        src={file(photos[index][0])}
        width={1080}
        height={1080}
        alt={photos[index][lang + 1]}
      />
      <div className="viewer-foot">
        <button
          className="round"
          onClick={() => next(-1)}
          aria-label={lang ? "پچھلی تصویر" : "Previous photo"}
        >
          <ArrowLeft />
        </button>
        <span aria-live="polite">
          {photos[index][lang + 1]}{" "}
          <small dir="ltr">
            {lang ? urNumber(index + 1) : index + 1} /{" "}
            {lang ? urNumber(photos.length) : photos.length}
          </small>
        </span>
        <button
          className="round"
          onClick={() => next(1)}
          aria-label={lang ? "اگلی تصویر" : "Next photo"}
        >
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}

export function Certificate({ lang }: { lang: number }) {
  const [large, setLarge] = useState(false);
  const scan = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const zoomLabel = large
    ? lang
      ? "پوری سند دیکھیں"
      : "Zoom out"
    : lang
      ? "سند بڑی کریں"
      : "Zoom in";

  useLayoutEffect(() => {
    const el = scan.current!;
    // The recipient's name sits just above the centre of the original scan.
    el.scrollLeft = large ? (el.scrollWidth - el.clientWidth) / 2 : 0;
    el.scrollTop = large ? el.scrollHeight * 0.485 - el.clientHeight / 2 : 0;
  }, [large]);

  return (
    <div
      className="cert-card"
      data-zoom={large}
      onKeyDown={(e) => {
        if (!large) return;
        const dx =
          Number(e.key === "ArrowRight") - Number(e.key === "ArrowLeft");
        const dy = Number(e.key === "ArrowDown") - Number(e.key === "ArrowUp");
        if (dx || dy) {
          e.preventDefault();
          scan.current!.scrollBy(dx * 60, dy * 60);
        }
      }}
    >
      <div className="cert-heading">
        <Image
          className="cert-ceremony"
          src="/studio/training/certificate-ceremony-new.webp"
          alt={
            lang
              ? "مومن علی اپنی سند وصول کرتے ہوئے"
              : "Momin Ali receiving his certificate"
          }
          width={428}
          height={760}
          loading="eager"
        />
        <h3 className="display">
          <span className="cert-kicker mono">
            <TrainingMark />
            {lang ? "تربیتی سند" : "Certificate"}
          </span>
          <span className="cert-course">
            {lang ? "آئی فون کی مرمت" : "iPhone repair"}
          </span>
          <span className="cert-level">
            {lang ? "لیول ۱ اور ۲" : "Level 1 & 2"}
          </span>
        </h3>
      </div>
      <dl className="cert-footer">
        <div>
          <dt>{lang ? "نام" : "Awarded to"}</dt>
          <dd>{lang ? "مومن علی" : "Momin Ali"}</dd>
        </div>
        <div>
          <dt>{lang ? "تاریخِ اجرا" : "Issued"}</dt>
          <dd>
            <time dateTime="2026-02-03">
              {lang ? "۳ فروری ۲۰۲۶" : "03 Feb 2026"}
            </time>
          </dd>
        </div>
        <div>
          <dt>{lang ? "سند نمبر" : "Serial no"}</dt>
          <dd>{lang ? "۱۵۹۲" : "1592"}</dd>
        </div>
      </dl>
      <div className="cert-frame">
        <div className="cert-scroll" ref={scan} dir="ltr">
          <button
            onClick={(e) => {
              if (!e.detail || !drag.current?.moved) setLarge(!large);
              drag.current = null;
            }}
            onPointerDown={(e) => {
              drag.current = null;
              // Touch screens use the browser's momentum scrolling.
              if (!large || e.pointerType !== "mouse" || e.button !== 0) return;
              const el = scan.current!;
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = {
                x: e.clientX,
                y: e.clientY,
                left: el.scrollLeft,
                top: el.scrollTop,
                moved: false,
              };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
              const dx = d.x - e.clientX,
                dy = d.y - e.clientY;
              if (!d.moved && Math.hypot(dx, dy) < 4) return;
              d.moved = true;
              scan.current!.scrollTo(d.left + dx, d.top + dy);
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            aria-pressed={large}
            aria-label={lang ? "سند کا سائز تبدیل کریں" : "Zoom certificate"}
            className={large ? "large" : ""}
          >
            <Image
              src="/momin/certificate.jpeg"
              alt={
                lang
                  ? "مومن علی کی لیول ۱ اور ۲ کی سند"
                  : "Momin Ali’s Level 1 and 2 certificate"
              }
              width={2048}
              height={1390}
              loading="eager"
              draggable={false}
            />
          </button>
        </div>
      </div>
      <div className="cert-actions">
        {large ? (
          <span className="cert-hint">
            <Move size={19} aria-hidden="true" />
            {lang ? "سند کو کھسکا کر دیکھیں" : "Drag to move"}
          </span>
        ) : (
          <a
            href="https://www.instagram.com/iphonefixilab/"
            target="_blank"
            rel="noreferrer"
            className="cert-issuer"
          >
            <span>
              {lang ? "آئی فون فکس" : "iPhone Fix"}{" "}
              <ArrowUpRight size={15} aria-hidden="true" />
            </span>
            {lang ? "ٹریننگ سینٹر، لاہور" : "Training Center, Lahore"}
          </a>
        )}
        <button className="cert-zoom" onClick={() => setLarge(!large)}>
          {large ? (
            <ZoomOut size={20} aria-hidden="true" />
          ) : (
            <ZoomIn size={20} aria-hidden="true" />
          )}
          {zoomLabel}
        </button>
      </div>
    </div>
  );
}
