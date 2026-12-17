import Image from "next/image";
import { flushSync } from "react-dom";
import { useRef, useState, type CSSProperties, type TouchEvent } from "react";
import { ChevronRight, Globe, Phone, Play, X } from "lucide-react";
import { Brand } from "./Brand";
import { useModalDialog, WhatsAppIcon } from "./Details";
import { nav, tel } from "./content";

const destinations = {
  top: ["My Story", "میرا تعارف"],
  services: ["Repair Explorer", "مرمت کی خدمات"],
  gallery: ["Workshop", "ورکشاپ"],
  checkup: ["Troubleshooting Guide", "خرابی کی جانچ کا طریقہ"],
  process: ["How It Works", "مرمت کا طریقہ"],
  faq: ["Common Questions", "عام سوالات"],
};

// A small set of two-colour drawings, all on the same 32-unit grid.
function Drawing({ section }: { section: keyof typeof destinations }) {
  return (
    <svg
      className="drawer-drawing"
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {section === "top" && (
        <>
          <rect x="2.5" y="5.5" width="27" height="21" rx="5" />
          <circle cx="11" cy="13" r="3.2" />
          <path d="M5.7 22c.8-5.3 9.8-5.3 10.6 0" />
          <path className="copper" d="M20 12.5h5M20 17h3.3" />
        </>
      )}
      {section === "services" && (
        <>
          <path d="M3.9 12.6q-2.7-1.5 0-3.1l9-5.3q3.1-1.9 6.2 0l9 5.3q2.7 1.6 0 3.1l-9 5.3q-3.1 1.8-6.2 0z" />
          <path className="copper" d="m3 16.6 10 5.8q3 1.7 6 0l10-5.8" />
          <path d="m3 21.5 10 5.8q3 1.7 6 0l10-5.8" />
        </>
      )}
      {section === "gallery" && (
        <>
          <g transform="rotate(-34 13 11)">
            <rect x="9" y="4" width="8" height="13" rx="2" />
            <path d="M11.5 1.5h3M11.5 19.5h3" />
          </g>
          <path d="M7.8 10.2A9.6 9.6 0 0 0 13 27.9M5 28h22M16 24h10" />
          <path className="copper" d="m22 13 3-2.5M23.7 17h4.5M22.7 20.5l2 1" />
        </>
      )}
      {section === "process" && (
        <>
          <circle cx="6.6" cy="8" r="3.4" />
          <path d="M10 8h12.5a4 4 0 1 1 0 8h-13a4 4 0 1 0 0 8h6.8" />
          <path className="copper" d="m20 24 3.2 3.2 6-7" strokeWidth="2.3" />
        </>
      )}
      {section === "checkup" && (
        <>
          <rect x="8" y="2.5" width="16" height="27" rx="4" />
          <path d="M14 5.5h4M14 26.5h4" />
          <path className="copper" d="M2 16h9l3-6 4 12 3-6h9" />
        </>
      )}
      {section === "faq" && (
        <>
          <path d="M12 24H9l-5.5 4 .9-7.1A10.9 10.9 0 0 1 3 15.5v-1.8C3 7.8 6.7 4 13 4h3.4C22.8 4 26 7.7 26 13.5" />
          <path d="M18.5 24.7c-3.7-4.7.1-10.2 5.4-9.4 4.8.5 6.5 5.4 4.4 9l.8 4.1-4.3-1.8c-2.3.5-5-.1-6.3-1.9Z" />
          <path
            className="copper"
            d="M10.7 11.3c.8-4.2 7.3-3.3 6.7.7-.3 2-3.6 2-3.6 4M13.8 19h.03"
            strokeWidth="2.1"
          />
        </>
      )}
    </svg>
  );
}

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
              <Drawing section={id} />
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
