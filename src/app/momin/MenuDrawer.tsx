import Image from "next/image";
import { flushSync } from "react-dom";
import { useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { ChevronRight, Globe, Phone, Play, X } from "lucide-react";
import { SectionIcon } from "./SectionIcon";
import { Brand } from "./Brand";
import { useModalDialog, WhatsAppIcon } from "./Details";
import { nav, serviceHeading, tel } from "./content";

const destinations = {
  top: ["My Story", "میرا تعارف"],
  services: serviceHeading,
  gallery: ["Workshop", "ورکشاپ"],
  checkup: ["Troubleshooting Guide", "خرابی کی جانچ کا طریقہ"],
  process: ["How It Works", "مرمت کا طریقہ"],
  faq: ["Common Questions", "عام سوالات"],
};

function FilmLink({ l, film }: { l: number; film: () => void }) {
  return (
    <button className="drawer-film" onClick={film}>
      <span className="drawer-art" aria-hidden="true">
        <Image
          src="/lab/teardown-880.webp"
          alt=""
          width={880}
          height={587}
          loading="eager"
        />
        <svg
          viewBox="0 0 300 200"
          fill="none"
          stroke="currentColor"
          strokeWidth=".85"
        >
          <g className="drawer-scope" transform="translate(233 57)">
            <circle r="20.5" strokeDasharray="23 9.2" />
            <path d="M-26 0h10M16 0h10M0-26v10M0 16v10" />
          </g>
          <path className="drawer-trace" d="m234 83v32l-32 32h-40" />
          <circle cx="162" cy="147" r="2.5" fill="currentColor" />
        </svg>
      </span>
      <span className="drawer-film-title display">
        {l ? (
          <>
            میری
            <br />
            ورکشاپ
          </>
        ) : (
          <>
            At The
            <br />
            Bench
          </>
        )}
      </span>
      <span className="film-link-label">
        <span className="film-play">
          <Play size={12} fill="currentColor" strokeWidth={1.7} />
        </span>
        {l ? "فلم دیکھیں" : "Watch Film"}
        <span className="film-time mono" dir="ltr">
          {l ? "۰:۱۸" : "0:18"}
        </span>
      </span>
    </button>
  );
}

type Props = {
  l: number;
  active: string;
  close: () => void;
  toggle: () => void;
  film: () => void;
  start: () => void;
  requestLabel: string;
};

export function MenuDrawer({
  l,
  active,
  close,
  toggle,
  film,
  start,
  requestLabel,
}: Props) {
  const panel = useModalDialog();
  const [preview, setPreview] = useState<number | null>(null);
  const current = Math.max(
    0,
    nav.findIndex(([id]) => id === active),
  );
  const touch = useRef<{ x: number; y: number; offset: number } | null>(null);
  const exit = useRef(false);
  const direction = l ? -1 : 1;

  // Restore focus and unlock the page before the native anchor starts scrolling.
  // Closing a dialog during a smooth fragment scroll interrupts it in Chromium.
  function followLink() {
    flushSync(close);
  }
  function dismiss() {
    const el = panel.current;
    if (!el || exit.current) return;
    exit.current = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !el.animate) {
      close();
      return;
    }
    const motion = el.animate(
      [
        { translate: el.style.translate || "0px", opacity: 1 },
        {
          translate:
            direction * (touch.current?.offset || 0) + direction * 62 + "px",
          opacity: 0,
        },
      ],
      { duration: 165, easing: "cubic-bezier(.4,0,.7,.32)", fill: "forwards" },
    );
    motion.onfinish = () => {
      if (el.isConnected) close();
    };
  }
  function drag(e: TouchEvent<HTMLDialogElement>) {
    const t = touch.current;
    if (!t || e.touches.length !== 1) return;
    const x = (e.touches[0].clientX - t.x) * direction;
    if (!t.offset && Math.abs(e.touches[0].clientY - t.y) > 10) {
      touch.current = null;
      return;
    }
    if (!t.offset && x < 10) return;
    t.offset = Math.max(0, x - 8);
    e.currentTarget.style.translate = t.offset * direction + "px";
  }
  function release(e: TouchEvent<HTMLDialogElement>) {
    const el = e.currentTarget;
    if (
      e.type !== "touchcancel" &&
      (touch.current?.offset ?? 0) > el.offsetWidth * 0.2
    ) {
      dismiss();
      return;
    }
    if (touch.current?.offset) {
      const from = el.style.translate;
      el.style.translate = "";
      el.animate?.([{ translate: from }, { translate: "0px" }], {
        duration: 200,
        easing: "ease-out",
      });
    }
    touch.current = null;
  }
  return (
    <dialog
      id="site-menu"
      className="menu-panel"
      ref={panel}
      dir={l ? "rtl" : "ltr"}
      aria-label={l ? "مینو" : "Menu"}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touch.current =
          e.touches.length === 1 &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
            ? { x: t.clientX, y: t.clientY, offset: 0 }
            : null;
      }}
      onTouchMove={drag}
      onTouchEnd={release}
      onTouchCancel={release}
    >
      <div className="mobile-links">
        <div className="drawer-top">
          <button
            type="button"
            className="drawer-close close"
            onClick={dismiss}
            aria-label={l ? "مینو بند کریں" : "Close Menu"}
          >
            <X size={22} strokeWidth={1.8} />
          </button>
          <Brand l={l} onClick={followLink} />
          <button
            className="lang"
            onClick={() => {
              touch.current = null;
              setPreview(null);
              toggle();
            }}
            aria-label={l ? "Switch To English" : "اردو میں دیکھیں"}
            lang={l ? "en" : "ur"}
          >
            <Globe size={17} />
            {l ? "EN" : "اردو"}
          </button>
        </div>
        <FilmLink l={l} film={film} />
        <nav
          aria-label={l ? "ویب سائٹ کے حصے" : "Site Sections"}
          style={{ "--row": preview ?? current } as CSSProperties}
          onPointerLeave={() => setPreview(null)}
          onBlur={() => setPreview(null)}
        >
          {nav.map(([id], i) => (
            <a
              key={id}
              href={"#" + id}
              aria-current={id === active ? "location" : undefined}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey)
                  followLink();
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setPreview(i);
              }}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) setPreview(i);
              }}
              data-lit={i === (preview ?? current)}
            >
              <SectionIcon section={id} />
              <span>{destinations[id][l]}</span>
              <ChevronRight aria-hidden="true" strokeWidth={1.65} size={19} />
            </a>
          ))}
        </nav>
        <div className="drawer-actions">
          <button className="pill primary" onClick={start}>
            {requestLabel.replace(/\b[a-z]/g, (letter) => letter.toUpperCase())}
            <WhatsAppIcon />
          </button>
          <a
            className="drawer-phone"
            href={tel}
            aria-label={l ? "مومن علی کو کال کریں" : "Call Momin Ali"}
            title="+92 312 0123816"
          >
            <Phone size={21} strokeWidth={1.85} />
          </a>
        </div>
      </div>
    </dialog>
  );
}
