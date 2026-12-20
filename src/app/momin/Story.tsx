import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { moviePath, changeToLite, canPreloadVideo } from "./media";
import { mobile, networks } from "./content";
import { file } from "./Details";
import { TechnicianBadge } from "./Brand";

// The two end prints peek into frame on either side of the four main photos.
const trainingPhotos = [
  ["lab-relaxed", "Bench practice", "عملی تربیت", "53%"],
  ["training-center-pose", "Training center", "تربیتی ادارہ", "49%"],
  ["team-photo", "In class", "کلاس میں", "58%"],
  ["lab-work", "Board diagrams", "بورڈ کا خاکہ", "50%"],
  ["microscope-setup", "Inspection", "معائنہ", "50%"],
  ["certificate-ceremony-new", "03.02.2026", "۳ فروری ۲۰۲۶", "23%"],
] as const;

const scenes = [
  {
    label: [
      ["Certified", "iPhone Technician"],
      ["سند یافتہ", "آئی فون ٹیکنیشن"],
    ],
    title: ["Momin Ali", "مومن علی"],
    copy: [
      "I repair iPhones in Rawalpindi and Islamabad, from cracked screens to damaged chips.",
      "میں راولپنڈی اور اسلام آباد میں آئی فون کی ٹوٹی اسکرین سے لے کر خراب چِپ تک کی مرمت کرتا ہوں۔",
    ],
    time: 6.4,
  },
  {
    label: ["Lahore, Pakistan  /  2026", "لاہور، پاکستان  /  ۲۰۲۶"],
    title: ["My training", "میری تربیت"],
    copy: [
      "I earned my Level 1 and 2 certificates at iPhone Fix Training Center in Lahore.",
      "میں نے لاہور کے آئی فون فکس ٹریننگ سینٹر سے لیول ۱ اور ۲ کی سند حاصل کی۔",
    ],
    time: 4.8,
  },
  {
    label: ["Under the microscope", "مائیکروسکوپ سے جانچ"],
    title: ["Chip work", "چپ کی مرمت"],
    copy: [
      "One broken connection can stop an iPhone. I find it and rebuild it under the microscope.",
      "ایک جوڑ ٹوٹنے سے بھی آئی فون بند ہو سکتا ہے۔ میں مائیکروسکوپ سے خرابی تلاش کر کے یہ جوڑ ٹھیک کرتا ہوں۔",
    ],
    time: 4.3,
  },
  {
    label: ["Eight common repairs", "آئی فون کی آٹھ عام خرابیاں"],
    title: ["Teardown", "فون کے اندر"],
    copy: [
      "Before I replace a part, I check what failed. Explore the eight repairs I do below.",
      "کوئی بھی پرزہ بدلنے سے پہلے میں خرابی کی وجہ معلوم کرتا ہوں۔ نیچے دیکھیں کہ میں کن آٹھ خرابیوں کی مرمت کرتا ہوں۔",
    ],
    time: 6,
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
        <span>{end.label[l]}</span>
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
    intro = useRef<HTMLVideoElement>(null),
    movie = useRef<HTMLVideoElement>(null);
  const touch = useRef<[number, number] | null>(null);
  const clock = useRef({
    scene: 0,
    remaining: scenes[0].time * 1000,
    start: 0,
  });
  const current = scenes[scene];
  const running =
    play &&
    !blocked &&
    inView &&
    !(scene === 0 && (badgeFocused || badgePointed));
  useEffect(() => {
    if (!inView || primed || !play || blocked) return;
    const timer = setTimeout(() => prime(true), 1150);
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
      clock.current = { scene, remaining: current.time * 1000, start: 0 };
    if (!running) return;
    const elapsedFrom = performance.now();
    clock.current.start = elapsedFrom;
    const timer = window.setTimeout(() => {
      setScene((scene + 1) % scenes.length);
    }, clock.current.remaining);
    return () => {
      window.clearTimeout(timer);
      clock.current.remaining -= performance.now() - elapsedFrom;
    };
  }, [running, scene, current.time]);
  useEffect(() => {
    const clip = intro.current;
    if (
      !clip ||
      !running ||
      !canPreloadVideo() ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    if (!clip.getAttribute("src")) clip.src = moviePath("intro");
    clip.play().catch(() => {
      // Low Power Mode can block even silent video. The stills keep running.
      if (clip.paused) clip.dataset.playing = "false";
    });
    return () => clip.pause();
  }, [running, scene]);

  function syncIntro(clip: HTMLVideoElement) {
    if (clip.paused || !running) return;
    const { remaining, start } = clock.current;
    const elapsed =
      current.time + (performance.now() - start - remaining) / 1000;
    // A delayed download must never cut back from the handover to the bench.
    if (elapsed - clip.currentTime > 0.55 && elapsed < current.time) {
      // Seek at most once. A non-seekable stream should stay on the timed
      // stills instead of repeatedly jumping to frame zero.
      if (
        clip.dataset.aligned ||
        !clip.seekable.length ||
        clip.seekable.end(clip.seekable.length - 1) < elapsed
      ) {
        clip.dataset.playing = "false";
        clip.pause();
        return;
      }
      clip.dataset.aligned = "true";
      clip.currentTime = elapsed;
      return;
    }
    clip.dataset.playing = "true";
  }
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
        // Buffer the teardown during the preceding chapter.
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
          {scene === 0 && (
            <video
              className="intro-reel"
              ref={intro}
              muted
              playsInline
              preload="none"
              onPlaying={(e) => syncIntro(e.currentTarget)}
              onWaiting={(e) => {
                e.currentTarget.dataset.playing = "false";
              }}
              onError={(e) => {
                e.currentTarget.dataset.playing = "false";
              }}
            />
          )}
        </div>
        <div className={"frame macro" + (scene === 2 ? " active" : "")}>
          {(scene === 2 || scene === 1) && (
            <picture>
              <source media="(max-width:700px)" srcSet="/lab/macro-1152.webp" />
              <Image
                alt=""
                src="/lab/macro-1672.webp"
                width={1672}
                height={941}
                loading="eager"
                fetchPriority="low"
              />
            </picture>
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
        {scene === 2 && (
          <svg
            className="loupe"
            viewBox="0 0 280 280"
            fill="none"
            stroke="currentColor"
          >
            <circle
              cx="140"
              cy="140"
              r="130"
              strokeDasharray="1 6"
              strokeWidth="6"
            />
            <circle cx="140" cy="140" r="109" opacity=".5" />
            <path strokeWidth="2" d="M5 140h43m184 0h43M140 5v43m0 184v43" />
            <path d="M30 140h220" className="scan" />
          </svg>
        )}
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
