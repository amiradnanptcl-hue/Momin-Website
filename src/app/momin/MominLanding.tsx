"use client";
import {
  memo,
  useState,
  useEffect,
  useSyncExternalStore,
  useCallback,
  useRef,
} from "react";
import Image from "next/image";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Plus,
  Mail,
  PhoneCall,
  Expand,
  Award,
} from "lucide-react";
import { nav, photos, urNumber, faq, tel, email, whatsapp } from "./content";
import { Certificate, Viewer, Overlay, file, WhatsAppIcon } from "./Details";
import { Checkup } from "./guide/Checkup";
import { Procedure } from "./Procedure";
import { Brand } from "./Brand";
import { ReelCard, ReelPlayer, reelTitle } from "./FooterReel";
import { SectionNav } from "./SectionNav";
import { MenuDrawer } from "./MenuDrawer";
import { Story } from "./Story";
import { Phone, useExplorer } from "./Phone";
import { Enquiry, useRequest } from "./Enquiry";
import { moviePath, changeToLite, playOnOpen } from "./media";
import "./studio.css";
import "./explorer.css";
import "./overlay.css";
import "./journey.css";
import "./drawer.css";
import "./repair.css";
import "./urdu.css";
import "./certificate.css";
import "./footer.css";

type Modal = "enquiry" | "menu" | "certificate" | "viewer" | "film" | "reel";
function readLang() {
  const requested = new URLSearchParams(window.location.search).get("lang");
  if (requested === "ur" || requested === "en")
    return requested === "ur" ? 1 : 0;
  try {
    return localStorage.getItem("momin-lang") === "ur" ? 1 : 0;
  } catch {
    return 0;
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
}

function Workshop({
  l,
  show,
  certificate,
}: {
  l: number;
  show: (i: number) => void;
  certificate: () => void;
}) {
  const strip = useRef<HTMLDivElement>(null);
  const [near, warm] = useState(false);
  const [first, index] = useState(0);
  useEffect(() => {
    const el = strip.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          warm(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const [limits, setLimits] = useState([true, false]);
  useEffect(() => {
    const el = strip.current!;
    const onScroll = () => {
      const x = Math.abs(el.scrollLeft);
      const end = el.scrollWidth - x - el.clientWidth < 2;
      setLimits((old) =>
        old[0] === x < 2 && old[1] === end ? old : [x < 2, end],
      );
      const children = Array.from(el.children) as HTMLElement[];
      const origin = children[0].offsetLeft;
      const offset = children.findLastIndex(
        (c) => Math.abs(c.offsetLeft - origin) <= x + 8,
      );
      index(Math.max(0, offset));
    };
    const update = new ResizeObserver(onScroll);
    update.observe(el);
    el.addEventListener("scroll", onScroll);
    const raf = requestAnimationFrame(() => {
      el.scrollLeft = 0;
      onScroll();
    });
    return () => {
      update.disconnect();
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [l]);
  function slide(d: number) {
    const el = strip.current!;
    const children = Array.from(el.children) as HTMLElement[];
    const left = Math.abs(el.scrollLeft);
    const xs = children.map((c) =>
      Math.abs(c.offsetLeft - children[0].offsetLeft),
    );
    const next =
      d === 1
        ? xs.find((x) => x > left + 5)
        : xs.reverse().find((x) => x < left - 5);
    el.scrollTo({
      left: (l ? -1 : 1) * (next ?? 0),
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section className="paper workshop" id="gallery">
      <div className="page-width">
        <div id="about" className="kicker mono">
          {l ? "ورکشاپ کی تصاویر" : "Workshop archive"}
        </div>
        <div className="report">
          <h2 className="display">
            {l ? (
              "میری ورکشاپ"
            ) : (
              <>
                At the <br />
                bench
              </>
            )}
          </h2>
          <div className="intro">
            <p>
              {l
                ? "لاہور میں تربیت کے دوران میں نے بورڈ کا ایک ایک جوڑ چیک کر کے خرابی کا پتا لگانا سیکھا۔ ان تصویروں میں میرے ساتھی، کام کی جگہ اور اوزار نظر آ رہے ہیں۔"
                : "In Lahore, I learned to follow a fault down to a single connection. These are the benches I trained at, the people I learned with and the tools I use."}
            </p>
            <button
              type="button"
              className="workshop-cert"
              onClick={certificate}
              aria-haspopup="dialog"
              aria-label={
                l ? "لیول ۱ اور ۲ کی سند دیکھیں" : "View Level 1 & 2 certificate"
              }
            >
              <span className="workshop-seal" aria-hidden="true">
                <Award size={23} strokeWidth={1.85} />
              </span>
              <span className="workshop-proof">
                <span>{l ? "لیول ۱ اور ۲" : "Level 1 & 2"}</span>
                <strong>{l ? "سند دیکھیں" : "View certificate"}</strong>
              </span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </button>
          </div>
          <div className="paging">
            <button
              className="round"
              disabled={limits[0]}
              aria-label={l ? "پچھلی تصاویر" : "Previous images"}
              onClick={() => slide(-1)}
            >
              <ArrowLeft size={20} />
            </button>
            <button
              className="round"
              disabled={limits[1]}
              aria-label={l ? "اگلی تصاویر" : "Next images"}
              onClick={() => slide(1)}
            >
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </div>
      <div className="photo-strip" ref={strip}>
        {photos.map(([id, en, ur], i) => (
          <button
            key={id}
            className="print"
            data-photo={id}
            onClick={() => show(i)}
          >
            <span>
              {near && (
                <Image
                  src={file(id)}
                  width={900}
                  height={900}
                  alt=""
                  decoding="async"
                />
              )}
              <i>
                <Expand size={19} />
              </i>
            </span>
            <span>
              <b className="mono" dir="ltr">
                {l ? urNumber("0" + (i + 1)) : "0" + (i + 1)} /{" "}
                {l ? urNumber("0" + photos.length) : "0" + photos.length}
              </b>
              {l ? ur : en}
            </span>
          </button>
        ))}
      </div>
      <div className="page-width gallery-scale" aria-hidden="true">
        <i
          style={{
            transform:
              "scaleX(" +
              (limits[1] ? 1 : Math.max(1, first + 1) / photos.length) +
              ")",
          }}
        />
      </div>
    </section>
  );
}
// Scroll and overlay updates should leave the guide and photo strip intact.
const Guide = memo(Checkup);
const Archive = memo(Workshop);
const networks = [
  ["Instagram", "https://www.instagram.com/momin__512", "انسٹاگرام"],
  ["TikTok", "https://www.tiktok.com/@momin_ali_512", "ٹک ٹاک"],
  ["Facebook", "https://www.facebook.com/share/1DhodbhHvZ/", "فیس بک"],
  ["Telegram", "https://t.me/MominAli512", "ٹیلی گرام"],
  ["WhatsApp", whatsapp, "واٹس ایپ"],
] as const;
export default function MominLanding() {
  const saved = useSyncExternalStore(subscribe, readLang, () => 0);
  const [choice, setChoice] = useState<number>();
  const l = choice ?? saved;
  const [modal, setModal] = useState<Modal | null>(null);
  const requestState = useRequest();
  const explorer = useExplorer();
  const requestLabel = requestState.touched
    ? l
      ? "درخواست جاری رکھیں"
      : "Resume request"
    : l
      ? "مرمت کروائیں"
      : "Start a repair";
  const [photo, setPhoto] = useState(0);
  const [active, setActive] = useState("");
  const open = (i?: number) => {
    const selected = i ?? explorer.pose;
    requestState.start(
      selected >= 0 && selected < 8 ? selected : -1,
      i !== undefined,
    );
    setModal("enquiry");
  };
  const show = useCallback((i: number) => {
    setPhoto(i);
    setModal("viewer");
  }, []);
  const close = () => {
    if (modal === "viewer") {
      const strip = document.querySelector<HTMLElement>(".photo-strip");
      const item = strip?.children[photo] as HTMLElement | undefined;
      if (item && strip) {
        const origin = (strip.children[0] as HTMLElement).offsetLeft;
        strip.scrollLeft = item.offsetLeft - origin;
      }
    }
    setModal(null);
  };
  const toggle = () => {
    setChoice(1 - l);
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", l ? "en" : "ur");
      history.replaceState(history.state, "", url);
    }
    try {
      localStorage.setItem("momin-lang", l ? "en" : "ur");
    } catch {}
  };
  useEffect(() => {
    document.documentElement.lang = l ? "ur" : "en";
    document.documentElement.dir = l ? "rtl" : "ltr";
    if (!l) return;
    // Static metadata can finish mounting after a saved Urdu preference.
    // Keep the tab and page in the same language across that handoff.
    const original = document.title;
    const title = "مومن علی — آئی فون کی مرمت کے ماہر";
    function localize() {
      if (document.title !== title) document.title = title;
    }
    const head = new MutationObserver(localize);
    head.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    localize();
    return () => {
      head.disconnect();
      document.title = original;
    };
  }, [l]);
  useEffect(() => {
    const ids = nav.map(([id]) => document.getElementById(id)!);
    const header = document.querySelector("header")!;
    function current() {
      const marked = ids.filter(
        (el) => el.getBoundingClientRect().top <= window.innerHeight * 0.28,
      );
      setActive(marked[marked.length - 1]?.id ?? "top");
      header.classList.toggle("solid", window.scrollY > 42);
    }
    current();
    window.addEventListener("scroll", current, { passive: true });
    window.addEventListener("resize", current);
    return () => {
      window.removeEventListener("scroll", current);
      window.removeEventListener("resize", current);
    };
  }, [l]);
  const certificate = useCallback(() => setModal("certificate"), []);
  const { touched, edit } = requestState;
  const enquire = useCallback(
    (model: string, issue: number, note: string) => {
      // Keep a visitor’s existing draft intact.
      if (!touched) edit({ model, issue, notes: { [issue]: note } });
      setModal("enquiry");
    },
    [edit, touched],
  );
  const request = (
    <button
      type="button"
      className="request"
      data-draft={requestState.touched}
      aria-haspopup="dialog"
      aria-describedby="request-hint"
      onClick={() => open()}
    >
      <span className="request-bezel" aria-hidden="true">
        <WhatsAppIcon size={24} />
      </span>
      {requestState.touched ? (
        <>
          <span className="request-full">{requestLabel}</span>
          <span className="request-short">
            {l ? "جاری رکھیں" : "Resume draft"}
          </span>
        </>
      ) : l ? (
        "تخمینہ لیں"
      ) : (
        "Get a Quote"
      )}
    </button>
  );
  const labels = {
    reel: reelTitle,
    film: ["Workshop film", "ورکشاپ کی ویڈیو"],
    certificate: ["Level 1 & 2 certificate", "لیول ۱ اور ۲ کی سند"],
    viewer: ["Workshop photos", "ورکشاپ کی تصاویر"],
    menu: ["Menu", "مینو"],
    enquiry: ["Start a repair", "مرمت کروائیں"],
  };
  return (
    <div className="studio" dir={l ? "rtl" : "ltr"} lang={l ? "ur" : "en"}>
      <a href="#services" className="skip">
        {l ? "میری خدمات دیکھیں" : "Skip to My Services"}
      </a>
      <header>
        <div className="page-width head">
          <Brand l={l} />
          <SectionNav l={l} active={active} />
          <div className="access">
            {request}
            <span id="request-hint" hidden>
              {l
                ? "واٹس ایپ پر بھیجنے سے پہلے درخواست دیکھیں۔"
                : "Review your request before continuing to WhatsApp."}
            </span>
            <button
              className="burger"
              onClick={() => setModal("menu")}
              aria-label={labels.menu[l]}
              aria-haspopup="dialog"
              aria-expanded={modal === "menu"}
              aria-controls={modal === "menu" ? "site-menu" : undefined}
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.85"
                aria-hidden="true"
              >
                <path d="M3 7.75h18M3 16.25h12" />
                <path
                  d="M19.5 16.25H21"
                  stroke="var(--hot)"
                  strokeWidth="2.7"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>
      <main>
        <Story l={l} blocked={!!modal} certificate={certificate} />
        <Phone l={l} open={open} blocked={!!modal} {...explorer} />
        <Archive l={l} show={show} certificate={certificate} />
        <Guide l={l} draft={touched} enquire={enquire} />
        <Procedure l={l} blocked={!!modal} open={() => open()} />
        <section className="paper faq" id="faq">
          <div className="page-width">
            <div>
              <div className="kicker mono">{l ? "عام سوالات" : "FAQ"}</div>
              <h2 className="display">
                {l ? (
                  "کوئی سوال؟"
                ) : (
                  <>
                    Questions<i>?</i>
                  </>
                )}
              </h2>
              <a href={whatsapp} target="_blank" rel="noreferrer">
                <WhatsAppIcon />
                {l ? "واٹس ایپ پر پوچھیں" : "Ask me on WhatsApp"}{" "}
                <ArrowUpRight size={17} />
              </a>
            </div>
            <div className="questions">
              {faq.map(([q, a], i) => (
                <details key={i} name="questions">
                  <summary>
                    {q[l]}
                    <Plus size={20} />
                  </summary>
                  <p>{a[l]}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer id="contact" aria-labelledby="contact-title">
        <div className="page-width">
          <div className="foot-top">
            <div className="foot-copy">
              <div className="foot-heading">
                <h2 id="contact-title">
                  {l ? (
                    <>
                      آئی فون ٹھیک
                      <br />
                      <i>کروانا ہے؟</i>
                    </>
                  ) : (
                    <>
                      Need your
                      <br />
                      iPhone <i>fixed?</i>
                    </>
                  )}
                </h2>
                <p>
                  {l ? (
                    "اسلام آباد، راولپنڈی اور لاہور میں مرمت۔ فون کوریئر سے بھی بھیج سکتے ہیں۔"
                  ) : (
                    <>
                      Islamabad, Rawalpindi &amp; Lahore{" "}
                      <span>Mail-in available</span>
                    </>
                  )}
                </p>
              </div>
              <div className="foot-actions">
                <button
                  type="button"
                  className="pill"
                  aria-haspopup="dialog"
                  onClick={() => open()}
                >
                  <WhatsAppIcon size={23} />
                  {requestLabel}
                </button>
                <a download href="/studio/Momin-Ali.vcf">
                  <ArrowDownToLine size={18} aria-hidden="true" />
                  {l ? "نمبر محفوظ کریں" : "Save contact"}
                </a>
              </div>
              <div className="direct">
                <a href={tel}>
                  <PhoneCall size={16} aria-hidden="true" />
                  <bdi dir="ltr">+92 312 0123816</bdi>
                </a>
                <a href={"mailto:" + email}>
                  <Mail size={17} aria-hidden="true" />
                  <bdi dir="ltr">{email}</bdi>
                </a>
              </div>
            </div>
            <div className="foot-social">
              <ReelCard l={l} blocked={!!modal} play={() => setModal("reel")} />
              <div
                className="networks"
                role="group"
                aria-label={l ? "سوشل میڈیا" : "Social links"}
              >
                {networks.map(([name, url, ur]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={l ? ur : name}
                  >
                    <Image
                      src={"/studio/social/" + name.toLowerCase() + ".svg"}
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                    />
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="last">
            <small>
              {l ? (
                <>© {urNumber(new Date().getFullYear())} مومن علی</>
              ) : (
                <>© {new Date().getFullYear()} Momin Ali</>
              )}
            </small>
            <a href="#top">
              {l ? "اوپر جائیں" : "Back to top"}
              <ArrowUp size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>
      {modal === "menu" && (
        <MenuDrawer
          l={l}
          active={active}
          close={close}
          toggle={toggle}
          film={() => setModal("film")}
          start={() => open()}
          requestLabel={requestLabel}
        />
      )}
      {modal && modal !== "menu" && (
        <Overlay
          key={modal}
          kind={modal}
          lang={l}
          close={close}
          title={labels[modal][l]}
        >
          {modal === "viewer" && (
            <Viewer lang={l} index={photo} change={show} />
          )}
          {modal === "certificate" && <Certificate lang={l} />}
          {modal === "enquiry" && <Enquiry l={l} request={requestState} />}
          {modal === "film" && <Film l={l} />}
          {modal === "reel" && <ReelPlayer l={l} />}
        </Overlay>
      )}
    </div>
  );
}

function Film({ l }: { l: number }) {
  const [src, setSrc] = useState(() => moviePath("story"));
  // The film is opened by a tap. Reuse the exact hero asset the browser chose.
  const [poster] = useState(
    () =>
      document.querySelector<HTMLImageElement>(".story .portrait picture img")
        ?.currentSrc || "/studio/bench-mobile.webp",
  );
  const [failed, fail] = useState(false);
  const [waiting, buffer] = useState(true);
  return (
    <div className="film-box">
      {failed ? (
        <div className="film-retry">
          <p>{l ? "ویڈیو لوڈ نہیں ہو سکی۔" : "The film couldn’t load."}</p>
          <button
            className="pill primary"
            onClick={() => {
              setSrc(moviePath("story", true));
              buffer(true);
              fail(false);
            }}
          >
            {l ? "دوبارہ کوشش کریں" : "Try again"}
          </button>
        </div>
      ) : (
        <video
          ref={playOnOpen}
          autoPlay
          controls
          playsInline
          src={src}
          onWaiting={() => buffer(true)}
          onPlaying={() => buffer(false)}
          onLoadedData={() => buffer(false)}
          onError={(e) => {
            if (!changeToLite(e.currentTarget, "story")) fail(true);
          }}
          poster={poster}
          aria-label={
            l
              ? "مومن علی کی تربیت اور ورکشاپ کی اصل تصاویر پر مبنی ویڈیو، پس منظر میں صرف موسیقی"
              : "Momin’s workshop and training in original photographs, music only"
          }
        />
      )}
      {waiting && !failed && (
        <span className="film-loading" role="status">
          {l ? "ویڈیو لوڈ ہو رہی ہے" : "Loading film…"}
        </span>
      )}
    </div>
  );
}
