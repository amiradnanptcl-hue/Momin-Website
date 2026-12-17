import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { usePlaybackArea } from "./Playback";
import { moviePath, playOnOpen } from "./media";
import { ArrowUpRight, Play } from "lucide-react";

const reelUrl = "https://www.instagram.com/reel/DgmyBDsIiLP/";
export const reelTitle = ["Pindi Boy in GTA VI", "پنڈی بوائے جی ٹی اے ۶ میں"];

function InstagramMark() {
  return (
    <Image
      src="/studio/social/instagram.svg"
      width={20}
      height={20}
      unoptimized
      alt=""
    />
  );
}

// Outline from the original 720 × 616 still. Keep the photo intact inside the print border.
const silhouette =
  "M208 543 L199 509 182 459 Q187 448 196 440 L206 426 Q211 414 220 411 L239 413 254 404 274 403 286 406 295 395 303 391 299 373 295 370 291 359 Q281 360 276 345 L272 326 266 316 262 302 261 283 264 269 269 257 279 249 288 238 299 232 315 227 323 228 330 224 342 228 351 228 364 233 374 243 379 255 385 264 392 283 389 303 386 308 Q397 303 391 327 L388 341 383 348 379 363 379 397 392 399 411 404 Q431 407 438 423 L445 439 451 470 460 485 476 530 485 556 209 557 Z";

function ReelPortrait() {
  return (
    <span className="reel-portrait" aria-hidden="true">
      <svg viewBox="0 0 720 616" fill="none" strokeLinejoin="round">
        <defs>
          <clipPath id="reel-portrait-clip" clipPathUnits="objectBoundingBox">
            <path
              d={silhouette}
              transform="scale(0.001388889 0.001623377)"
              fill="black"
            />
          </clipPath>
        </defs>
        <path
          d={silhouette}
          stroke="#1c0d20"
          strokeWidth={16}
          transform="translate(4 6)"
        />
        <path d={silhouette} stroke="#fff3d8" strokeWidth={10} />
      </svg>
      <Image
        src="/studio/momin-gta-frame.webp"
        fetchPriority="low"
        width={720}
        height={616}
        alt=""
        loading="lazy"
      />
    </span>
  );
}

function ReelPreview({ blocked }: { blocked: boolean }) {
  const preview = useRef<HTMLVideoElement>(null);
  const { active, reduced } = usePlaybackArea(preview);
  useEffect(() => {
    const video = preview.current!;
    const hints = navigator as Navigator & {
      connection?: { saveData?: boolean };
    };
    if (!active || blocked || reduced || hints.connection?.saveData) return;

    // Fetch only the small, silent chase. The full reel waits for a tap.
    video.muted = true;
    if (!video.hasAttribute("src")) {
      video.preload = "auto";
      video.src = moviePath("coast");
    }
    const reveal = () => {
      video.dataset.playing = "true";
    };
    const hide = () => {
      delete video.dataset.playing;
    };
    video.addEventListener("playing", reveal);
    video.addEventListener("ended", hide);
    video.addEventListener("error", hide);
    video.addEventListener("pause", hide);
    const timer = window.setTimeout(() => {
      if (document.hidden) return;
      video.currentTime = 0;
      video.play().catch(hide);
    }, 1000);
    return () => {
      clearTimeout(timer);
      video.removeEventListener("playing", reveal);
      video.removeEventListener("ended", hide);
      video.removeEventListener("error", hide);
      video.removeEventListener("pause", hide);
      video.pause();
      hide();
    };
  }, [active, blocked, reduced]);
  return (
    <video
      ref={preview}
      className="reel-preview"
      preload="none"
      muted
      playsInline
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}

export function ReelCard({
  l,
  play,
  blocked,
}: {
  l: number;
  play: () => void;
  blocked: boolean;
}) {
  return (
    <button
      className="reel-card"
      type="button"
      aria-haspopup="dialog"
      aria-label={
        l
          ? "انسٹاگرام ریل دیکھیں، پنڈی بوائے جی ٹی اے ۶ میں، ایک منٹ تیس سیکنڈ"
          : "Play Instagram reel, Pindi Boy in GTA VI, 1 minute 30 seconds"
      }
      onClick={play}
    >
      <Image
        src="/studio/vice-sunset.webp"
        fetchPriority="low"
        className="reel-sky"
        width={1200}
        height={500}
        alt=""
        loading="lazy"
      />
      <ReelPortrait />
      <ReelPreview blocked={blocked} />
      <span className="reel-byline mono">
        <InstagramMark />
        {l ? "انسٹاگرام ریل" : "Instagram Reel"}
      </span>
      <span className="reel-title display">
        <span>{l ? "پنڈی بوائے" : "Pindi Boy"}</span>
        <span className="reel-edition">
          {l ? (
            "جی ٹی اے ۶ میں"
          ) : (
            <>
              <i>in</i> GTA VI
            </>
          )}
        </span>
      </span>
      <span className="reel-runtime mono">
        <span className="reel-play">
          <Play
            size={14}
            strokeWidth={1.8}
            fill="currentColor"
            aria-hidden="true"
          />
        </span>
        <bdi dir="ltr">{l ? "۱:۳۰" : "1:30"}</bdi>
      </span>
    </button>
  );
}

// Mount the player only after a tap. The opening preview is independent of the full reel.
export function ReelPlayer({ l }: { l: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="reel-view">
      <a
        className="reel-source"
        href={reelUrl}
        rel="noreferrer"
        target="_blank"
        aria-label={
          l
            ? "مومن علی کی اصل ریل انسٹاگرام پر دیکھیں"
            : "Watch Momin Ali’s original reel on Instagram"
        }
      >
        <InstagramMark />
        <bdi dir="ltr">@momin__512</bdi>
        <ArrowUpRight size={17} aria-hidden="true" />
      </a>
      {failed ? (
        <div className="reel-error" role="status">
          <p>{l ? "ویڈیو لوڈ نہیں ہو سکی۔" : "The video couldn’t load."}</p>
          <a
            className="pill primary"
            href={reelUrl}
            rel="noreferrer"
            target="_blank"
          >
            {l ? "انسٹاگرام پر دیکھیں" : "Watch on Instagram"}
          </a>
        </div>
      ) : (
        <video
          controls
          playsInline
          autoPlay
          ref={playOnOpen}
          aria-label={reelTitle[l]}
          width={720}
          height={1280}
          dir="ltr"
          poster="/studio/momin-gta-cover.webp"
          src="/studio/momin-gta-reel.mp4"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
