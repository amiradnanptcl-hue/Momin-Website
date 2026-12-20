import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { moviePath, changeToLite, canPreloadVideo } from "./media";
import { MapPin } from "lucide-react";
import { mobile, networks } from "./content";
import { file } from "./Details";
import { TechnicianBadge } from "./Brand";

// The two end prints peek into frame on either side of the four main photos.
const trainingPhotos = [
  ["microscope-setup", "Inspection", "معائنہ", "50%"],
  ["training-center-pose", "Training center", "تربیتی ادارہ", "49%"],
  ["team-photo", "In class", "کلاس میں", "58%"],
  ["lab-relaxed", "Bench practice", "عملی تربیت", "53%"],
  ["certificate-ceremony-new", "03.02.2026", "۳ فروری ۲۰۲۶", "23%"],
  ["lab-work", "Board diagrams", "بورڈ کا خاکہ", "50%"],
] as const;

const scenes = [
  {
    label: [
      ["Certified", "iPhone Technician"],
      ["سند یافتہ", "آئی فون ٹیکنیشن"],
    ],
    title: ["Momin Ali", "مومن علی"],
    copy: [
      "I bring iPhones back to life, from cracked screens to the smallest chip on the board.",
      "اسکرین ٹوٹ گئی ہو یا بورڈ پر کوئی چھوٹی سی چپ خراب ہو، میں آپ کا آئی فون ٹھیک کرتا ہوں۔",
    ],
    time: 8,
  },
  {
    label: ["Lahore, Pakistan  /  2026", "لاہور، پاکستان  /  ۲۰۲۶"],
    title: ["My training", "میری تربیت"],
    copy: [
      "I trained at iPhone Fix Training Center in Lahore, earning Level 1 and 2 certification in iPhone repair.",
      "میں نے لاہور کے آئی فون فکس ٹریننگ سینٹر سے آئی فون کی مرمت سیکھی اور لیول ۱ اور ۲ کی سند حاصل کی۔",
    ],
    time: 6.5,
  },
  {
    label: ["Under the microscope", "مائیکروسکوپ سے جانچ"],
    title: ["Chip work", "چپ کی مرمت"],
    copy: [
      "A single broken connection can leave a phone completely silent. I trace the fault and rebuild the connection under a microscope.",
      "بورڈ کا ایک جوڑ ٹوٹنے سے بھی فون بند ہو سکتا ہے۔ میں مائیکروسکوپ کی مدد سے خراب جوڑ ڈھونڈ کر اسے دوبارہ بناتا ہوں۔",
    ],
    time: 6.5,
  },
  {
    label: ["Eight common repairs", "آئی فون کی آٹھ عام خرابیاں"],
    title: ["Teardown", "فون کے اندر"],
    copy: [
      "Every repair starts with a diagnosis. Take the phone apart in 3D and see what I check for eight common faults.",
      "مرمت سے پہلے میں خرابی کی وجہ معلوم کرتا ہوں۔ فون کے تھری ڈی ماڈل میں دیکھیں کہ ہر مسئلے کے لیے میں کون سا پرزہ چیک کرتا ہوں۔",
    ],
    time: 8,
  },
  {
    title: ["Momin Ali", "مومن علی"],
    label: ["Rawalpindi – Islamabad", "راولپنڈی – اسلام آباد"],
    copy: ["Follow us on social media", "سوشل میڈیا پر ہمیں فالو کریں"],
    time: 5.2,
  },
] as const;

function SignOff({ l }: { l: number }) {
  const end = scenes[4];
  return (
    <div className="sign-off" dir={l ? "rtl" : "ltr"}>
      <div className="end-mark" role="img" aria-label="iFix Repair" dir="ltr">
        <span className="mark-tool" />
        <span className="mark-name" />
        <span className="mark-gleam" />
      </div>
      <div className="end-credit">
        <strong>{end.title[l]}</strong>
        <span>
          <MapPin aria-hidden="true" />
          {end.label[l]}
        </span>
      </div>
      <div className="end-contact" dir="ltr">
        <span>mominali.tech</span>
        <span>{mobile}</span>
      </div>
      <div className="end-social">
        <p>{end.copy[l]}</p>
        <div dir="ltr">
          {networks.map(([name, , ur], i) => (
            <Image
              key={name}
              alt={l ? ur : name}
              width={32}
              height={32}
              src={"/studio/social/" + name.toLowerCase() + ".svg"}
              style={{ "--order": i } as CSSProperties}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export function Story({
  l,
  blocked,
  certificate,
}: {
  l: number;
  blocked: boolean;
  certificate: () => void;
}) {
  const [scene, setScene] = useState(0);
  const [play, setPlay] = useState(true);
  const [badgeFocused, holdBadge] = useState(false);
  const [badgePointed, pointBadge] = useState(false);
  const [inView, setInView] = useState(false);
  const [primed, prime] = useState(false);
  const [cutReady, showCut] = useState(false);
  const [handoverReady, showHandover] = useState(false);
  const box = useRef<HTMLElement>(null),
    movie = useRef<HTMLVideoElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const clock = useRef({ scene: 0, remaining: scenes[0].time * 1000 });
  const current = scenes[scene];
  const running =
    play &&
    !blocked &&
    inView &&
    !(scene === 0 && (badgeFocused || badgePointed));
  useEffect(() => {
    if (!inView || primed || !play || blocked) return;
    const timer = setTimeout(() => prime(true), 1850);
    return () => clearTimeout(timer);
  }, [inView, primed, play, blocked]);
  useEffect(() => {
    const node = box.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => {
      if (reduce.matches) setPlay(false);
    };
    motion();
    reduce.addEventListener("change", motion);
    let visible = false;
    const update = () => setInView(visible && !document.hidden);
    const ob = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting && e.intersectionRatio >= 0.24;
        update();
      },
      { threshold: 0.25 },
    );
    ob.observe(node);
    document.addEventListener("visibilitychange", update);
    return () => {
      ob.disconnect();
      document.removeEventListener("visibilitychange", update);
      reduce.removeEventListener("change", motion);
    };
  }, []);
  useEffect(() => {
    // Keep the remaining chapter time while the menu is open or the hero is off screen.
    if (clock.current.scene !== scene)
      clock.current = { scene, remaining: current.time * 1000 };
    if (!running) return;
    const elapsedFrom = performance.now();
    const timer = window.setTimeout(() => {
      setScene((scene + 1) % scenes.length);
    }, clock.current.remaining);
    return () => {
      window.clearTimeout(timer);
      clock.current.remaining -= performance.now() - elapsedFrom;
    };
  }, [running, scene, current.time]);
  useEffect(() => {
    const m = movie.current!;
    if (scene === 3 && running) {
      if (!m.getAttribute("src")) m.src = moviePath("turn");
      m.play().catch(() => {});
    } else {
      m.pause();
      if (
        scene === 2 &&
        running &&
        canPreloadVideo() &&
        !m.getAttribute("src")
      ) {
        // The preceding chapter gives the native player 6.5s to buffer.
        m.preload = "auto";
        m.src = moviePath("turn");
      }
    }
    if (scene !== 3 && m.currentTime) m.currentTime = 0;
  }, [running, scene]);

  function step(offset: number) {
    pointBadge(false);
    holdBadge(false);
    setScene((scene + offset + scenes.length) % scenes.length);
  }
  const playLabel = play
    ? l
      ? "کہانی روکیں"
      : "Pause story"
    : l
      ? "کہانی چلائیں"
      : "Play story";
  return (
    <section
      ref={box}
      id="top"
      aria-label={l ? "مومن علی کی کہانی" : "Momin’s story"}
      className={"story scene" + scene + (running ? " running" : "")}
      style={{ "--duration": current.time + "s" } as CSSProperties}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touch.current = e.touches.length === 1 ? [t.clientX, t.clientY] : null;
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      onTouchEnd={(e) => {
        const origin = touch.current;
        touch.current = null;
        if (!origin) return;
        const dx = origin[0] - e.changedTouches[0].clientX,
          dy = origin[1] - e.changedTouches[0].clientY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6)
          step(Math.sign(dx) * (l ? -1 : 1));
      }}
    >
      <h1 className="sr-only">
        {l
          ? "مومن علی، آئی فون کی مرمت کے سند یافتہ ٹیکنیشن"
          : "Momin Ali, certified iPhone repair technician"}
      </h1>
      <div className="cinema" aria-hidden="true" dir="ltr">
        <div className={"frame portrait" + (scene === 0 ? " active" : "")}>
          <picture>
            <source
              type="image/avif"
              media="(max-width:740px)"
              srcSet="/studio/bench-828.avif"
            />
            <source type="image/avif" srcSet="/studio/bench-1200.avif" />
            <source
              media="(max-width:740px)"
              srcSet="/studio/bench-mobile.webp"
            />
            <Image
              alt=""
              src={file("microscope-work-2")}
              width={1200}
              height={1600}
              loading="eager"
              fetchPriority="high"
            />
          </picture>
          {scene === 0 && (
            <div className="cut-clock">
              {primed && (
                <picture className="optical-insert" data-loaded={cutReady}>
                  <source
                    media="(max-width:740px)"
                    srcSet="/lab/optics-sm.webp"
                  />
                  <Image
                    alt=""
                    width={1200}
                    height={1200}
                    src="/lab/optics.webp"
                    loading="eager"
                    fetchPriority="low"
                    onLoad={() => showCut(true)}
                  />
                </picture>
              )}
              <span className="lens-index" />
              <div className="handover" data-loaded={handoverReady}>
                {primed && (
                  <picture>
                    <source
                      media="(max-width: 428px) and (max-resolution: 1dppx)"
                      srcSet="/studio/training/certificate-ceremony-new.webp"
                    />
                    <Image
                      alt=""
                      width={800}
                      height={1422}
                      src={file("certificate-ceremony-new")}
                      loading="eager"
                      fetchPriority="low"
                      onLoad={() => showHandover(true)}
                    />
                  </picture>
                )}
              </div>
            </div>
          )}
        </div>
        <div className={"frame macro" + (scene === 2 ? " active" : "")}>
          {(scene === 2 || scene === 1) && (
            <div className="chip-field" dir="ltr" aria-hidden="true">
              <div className="chip-camera">
                <picture>
                  <source
                    media="(max-width:700px)"
                    srcSet="/lab/macro-1152.webp"
                  />
                  <Image
                    alt=""
                    src="/lab/macro-1672.webp"
                    width={1672}
                    height={941}
                    loading="eager"
                    fetchPriority="low"
                  />
                </picture>
                {scene === 2 && <SolderFocus />}
              </div>
            </div>
          )}
        </div>
        <div className={"frame archive" + (scene === 1 ? " active" : "")}>
          <div className="archive-deck">
            {(primed || scene === 1) &&
              trainingPhotos.map(([id, en, ur, focus], i) => (
                <figure key={id} style={{ "--slot": i - 3 } as CSSProperties}>
                  <Image
                    src={"/studio/training/" + id + ".webp"}
                    alt=""
                    width={570}
                    height={760}
                    style={{ objectPosition: "50% " + focus }}
                    loading="eager"
                    fetchPriority="low"
                    draggable={false}
                  />
                  <figcaption className="mono" dir={l ? "rtl" : "ltr"}>
                    <span dir="auto">{l ? ur : en}</span>
                    <span>{l ? "لاہور، پاکستان" : "LAHORE / PK"}</span>
                  </figcaption>
                </figure>
              ))}
          </div>
        </div>
        <div className={"frame layers" + (scene === 3 ? " active" : "")}>
          <video
            ref={movie}
            loop
            muted
            playsInline
            poster={scene >= 2 ? "/lab/exploded.webp" : undefined}
            preload="none"
            onError={(e) => {
              const v = e.currentTarget;
              if (!changeToLite(v, "turn")) {
                v.hidden = true;
              }
            }}
          />
        </div>
        <div className="shade" />
      </div>
      {scene === 4 ? (
        <SignOff l={l} />
      ) : (
        <div className="page-width story-shell" dir="ltr">
          <div className="script" dir={l ? "rtl" : "ltr"}>
            <div
              className="words"
              key={scene}
              aria-live={play ? "off" : "polite"}
            >
              {scene === 0 ? (
                <div
                  className="credential"
                  onPointerEnter={() => pointBadge(true)}
                  onPointerLeave={() => pointBadge(false)}
                  onPointerCancel={() => pointBadge(false)}
                  onFocus={(e) => holdBadge(e.target.matches(":focus-visible"))}
                  onBlur={() => holdBadge(false)}
                >
                  <TechnicianBadge
                    l={l}
                    label={scenes[0].label[l]}
                    open={certificate}
                  />
                </div>
              ) : (
                <div className="eyeline mono">
                  <i className="bars" aria-hidden="true">
                    <b />
                    <b />
                    <b />
                    <b />
                    <b />
                  </i>
                  {current.label[l]}
                </div>
              )}
              <div className="story-type display">
                {current.title[l].split(" ").map((word, i) => (
                  <span key={i}>
                    <strong>{word}</strong>
                  </span>
                ))}
              </div>
              <p>{current.copy[l]}</p>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        className="story-surface"
        aria-label={playLabel}
        onClick={() => setPlay((playing) => !playing)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          step((event.key === "ArrowRight" ? 1 : -1) * (l ? -1 : 1));
        }}
      />
    </section>
  );
}

// All coordinates refer to the 1152 × 648 macro photograph. The camera,
// the solder contact and the three copper traces share a single crop.
function SolderFocus() {
  return (
    <>
      <svg
        className="chip-traces"
        viewBox="0 0 1152 648"
        fill="none"
        strokeLinecap="round"
      >
        <path pathLength="1" d="M844 406 757 443 746 476 693 500" />
        <path pathLength="1" d="M846 409 772 442 758 485 718 503 700 556" />
        <path pathLength="1" d="M850 405 940 365 1042 323" />
      </svg>
      <div className="chip-contact">
        <span className="chip-heat" />
        <svg
          className="chip-focus"
          viewBox="0 0 240 240"
          fill="none"
          stroke="currentColor"
        >
          <circle
            cx="120"
            cy="120"
            r="104"
            strokeDasharray="1.7 5.56"
            strokeWidth="6"
            opacity=".9"
          />
          <circle cx="120" cy="120" r="89" opacity=".55" />
          <path d="M6 120h36m156 0h36M120 6v36M120 198v36" strokeWidth="1.8" />
          <path className="chip-scan" d="M48 120H192" />
          <path
            className="chip-lock"
            strokeWidth="2"
            d="M85 98V85h13m44 0h13v13m0 44v13h-13m-44 0H85v-13"
          />
        </svg>
      </div>
    </>
  );
}
