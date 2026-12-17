import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  ArrowRight,
  ScanLine,
  ReceiptText,
  Cpu,
  PackageCheck,
  Clock3,
  Wrench,
  CircleCheck,
  MapPin,
  Package,
  Microscope,
  Check,
} from "lucide-react";
import { steps, urNumber } from "./content";
import { WhatsAppIcon } from "./Details";
import { PlaybackDial, usePlaybackArea } from "./Playback";

const stepDuration = 4800;
const symbols = [ScanLine, ReceiptText, Cpu, PackageCheck];

function Quote({ l }: { l: number }) {
  return (
    <div className="estimate">
      <div className="stub">
        <div>
          <ReceiptText />
          {l ? "مرمت کا تخمینہ" : "Repair estimate"}
        </div>
        <span>
          <Wrench />
          {l ? "پرزے اور مزدوری" : "Parts & labour"}
          <Check />
        </span>
        <span>
          <Clock3 />
          {l ? "مرمت کا متوقع وقت" : "Estimated time"}
          <Check />
        </span>
        <i />
      </div>
      <div className="approval">
        <svg
          viewBox="0 0 56 56"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="28" cy="28" r="24" strokeWidth="1.5" />
          <path d="m17 29 7 7 16-17" pathLength="1" strokeWidth="4" />
        </svg>
      </div>
    </div>
  );
}

function Delivery() {
  return (
    <div className="delivery">
      <svg
        className="delivery-map"
        viewBox="0 0 500 330"
        fill="none"
        stroke="currentColor"
        strokeLinejoin="round"
      >
        <path
          strokeWidth="16"
          d="M165-22 85 155l95 51 71 156M54-25l82 66 80 42L452-37M-24 283l153-102 140-56 21-45 82-38 136 96M168 356l-23-93 122-34 122 69 146-48M277-30l53 117 43 65 80 174M-21 100l108 57 48-104M524 28 365 162l-54 11-59 61-108 17M521 185l-63 34-80-64"
        />
        <path
          strokeWidth="4"
          d="M38-4 8 126l79 29-42 162M306 363l-41-129-6-120 89-51-36-83M539 147l-137 76 98 123M87 175l101-66L252 27M146 28l75 79 20 128 56 104M456-20l-92 78 22 48 98-70M420 300l92-30M292 88l177-90"
        />
        <path
          className="route-line"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray="3 10"
          d="M162 177h92a18 18 0 0 0 18-18v-28a18 18 0 0 1 18-18h78"
        />
      </svg>
      <Image src="/lab/pose8.webp" alt="" height={1074} width={1256} />
      <div className="parcel">
        <Package strokeWidth={1.6} />
      </div>
      <div className="destination">
        <MapPin fill="currentColor" strokeWidth={1.5} />
        <Check strokeWidth={3} />
      </div>
    </div>
  );
}

function RepairImage({
  index,
  l,
  current,
}: {
  index: number;
  l: number;
  current: boolean;
}) {
  const Icon = [ScanLine, CircleCheck, Microscope, PackageCheck][index];
  return (
    <div className="plate-content" data-current={current} aria-hidden="true">
      {index === 0 && (
        <>
          <Image
            className="plate-photo"
            src="/lab/teardown-880.webp"
            alt=""
            width={880}
            height={587}
          />
          <div className="inspection">
            <i />
          </div>
        </>
      )}
      {index === 1 && <Quote l={l} />}
      {index === 2 && (
        <>
          <Image
            className="plate-photo"
            src="/lab/macro-1152.webp"
            alt=""
            width={1152}
            height={648}
          />
          <svg
            className="focal"
            viewBox="0 0 200 200"
            fill="none"
            stroke="currentColor"
          >
            <circle
              cx="100"
              cy="100"
              r="95"
              strokeDasharray="1 6.46"
              strokeWidth="6"
            />
            <circle cx="100" cy="100" r="83" />
            <path d="M1 100h31m136 0h31M100 1v31m0 136v31" strokeWidth="2" />
            <circle className="focal-dot" cx="100" cy="100" r="10" />
          </svg>
        </>
      )}
      {index === 3 && <Delivery />}
      <div className="plate-caption">
        <Icon size={18} /> {steps[index].caption[l]}
      </div>
    </div>
  );
}

function Illustration({
  index,
  l,
  plate,
  children,
}: {
  index: number;
  l: number;
  plate: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  // The four photos are layered. Native lazy loading treats all four as
  // visible when opening the link to the troubleshooting section below.
  const [near, warm] = useState(false);
  useEffect(() => {
    const node = plate.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          warm(true);
          observer.disconnect();
        }
      },
      { rootMargin: "-82px 0px 480px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [plate]);
  return (
    <div className="repair-plate" ref={plate}>
      {near &&
        steps.map((_, i) => (
          <RepairImage key={i} index={i} l={l} current={index === i} />
        ))}
      <span className="plate-index mono" aria-hidden="true">
        <bdi dir="ltr">
          <b>{l ? urNumber("0" + (index + 1)) : "0" + (index + 1)}</b> /{" "}
          {l ? "۰۴" : "04"}
        </bdi>
      </span>
      {children}
    </div>
  );
}

export function Procedure({
  l,
  open,
  blocked,
}: {
  l: number;
  open: () => void;
  blocked: boolean;
}) {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"auto" | "play" | "pause">("auto");
  const [holding, hold] = useState(false);
  const end = step === steps.length - 1;
  const next = steps[step + 1];
  const NextIcon = symbols[step + 1];
  const start = useRef<[number, number] | null>(null);
  const swiped = useRef(false);
  const controls = useRef<HTMLDivElement>(null);
  const direction = l ? -1 : 1;
  const picture = useRef<HTMLDivElement>(null);
  const { active, reduced } = usePlaybackArea(picture);
  const enabled = mode === "play" || (mode === "auto" && !reduced);
  const playing = enabled && active && !blocked && !holding;
  const playbackLabel = enabled
    ? l
      ? "مراحل کی خودکار تبدیلی روکیں"
      : "Pause repair steps"
    : l
      ? "مراحل خود بخود دکھائیں"
      : "Play repair steps";

  useEffect(() => {
    if (!playing) return;
    // Never move the page, focus or the repair dialog during automatic playback.
    const timer = window.setTimeout(() => {
      if (!document.hidden) setStep((step + 1) % steps.length);
    }, stepDuration);
    return () => window.clearTimeout(timer);
  }, [playing, step, l]);

  function show(i: number) {
    setStep(i);
    const plate = picture.current;
    const bounds = plate?.getBoundingClientRect();
    // When the visitor has scrolled beyond the illustration, bring it back
    // only if the illustration and the step buttons fit together.
    if (
      plate &&
      bounds &&
      bounds.bottom < 74 + bounds.height / 2 &&
      innerHeight > 520
    ) {
      plate.scrollIntoView({ block: "start" });
    }
  }
  return (
    <section
      data-seen={active || undefined}
      className="service-route"
      id="process"
      aria-labelledby="process-title"
      data-phase={step}
    >
      <div
        className="page-width process-grid"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          swiped.current = false;
          hold(true);
          start.current = [e.clientX, e.clientY];
          if (
            e.pointerType === "mouse" &&
            (e.target as Element).closest(".repair-plate") &&
            !(e.target as Element).closest("button")
          ) {
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          start.current = null;
          hold(false);
        }}
        onLostPointerCapture={() => {
          start.current = null;
          hold(false);
        }}
        onPointerLeave={(e) => {
          if (
            e.pointerType === "mouse" &&
            !e.currentTarget.hasPointerCapture(e.pointerId)
          ) {
            start.current = null;
            hold(false);
          }
        }}
        onPointerUp={(e) => {
          const from = start.current;
          start.current = null;
          hold(false);
          if (!from) return;
          const dx = from[0] - e.clientX,
            dy = from[1] - e.clientY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
            swiped.current = true;
            setStep(
              (step + direction * Math.sign(dx) + steps.length) % steps.length,
            );
          }
        }}
        onClickCapture={(e) => {
          if (swiped.current && e.detail) {
            e.stopPropagation();
            swiped.current = false;
          }
        }}
        onFocus={(e) => {
          if (
            e.target.matches(":focus-visible") &&
            !e.target.closest(".playback-dial")
          )
            setMode("pause");
        }}
      >
        <div className="process-title">
          <div className="mono kicker">{l ? "طریقۂ کار" : "How it works"}</div>
          <h2 className="display" id="process-title">
            {l ? "مرمت کے مراحل" : "Your repair"}
          </h2>
        </div>
        <Illustration index={step} l={l} plate={picture}>
          <PlaybackDial
            className="process-play"
            label={playbackLabel}
            toggle={() => setMode(enabled ? "pause" : "play")}
            enabled={enabled}
            playing={playing}
            duration={stepDuration}
            cycle={step + "-" + l}
          />
        </Illustration>
        <div
          className="steps"
          ref={controls}
          role="group"
          aria-label={l ? "مرمت کا مرحلہ منتخب کریں" : "Choose a repair stage"}
          onKeyDown={(e) => {
            const buttons = controls.current!.querySelectorAll("button");
            const at = Array.from(buttons).indexOf(
              e.target as HTMLButtonElement,
            );
            const move =
              e.key === "ArrowRight"
                ? direction
                : e.key === "ArrowLeft"
                  ? -direction
                  : 0;
            if (!move && e.key !== "Home" && e.key !== "End") return;
            e.preventDefault();
            const next =
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? buttons.length - 1
                  : (at + move + buttons.length) % buttons.length;
            buttons[next].focus({ preventScroll: true });
            show(next);
          }}
        >
          {steps.map(({ label }, i) => {
            const Icon = symbols[i];
            return (
              <button
                key={i}
                aria-pressed={step === i}
                aria-controls="process-description"
                data-before={i < step}
                onClick={() => show(i)}
              >
                <span>
                  <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
                </span>
                {label[l]}
              </button>
            );
          })}
        </div>
        <div
          className="step-body"
          aria-live={enabled ? "off" : "polite"}
          aria-atomic="true"
        >
          {steps.map((stage, i) => (
            <div
              key={i}
              id={step === i ? "process-description" : undefined}
              aria-hidden={step !== i}
            >
              <h3>{stage.title[l]}</h3>
              <p>{stage.copy[l]}</p>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="process-next"
          data-last={end}
          aria-haspopup={end ? "dialog" : undefined}
          aria-controls={end ? undefined : "process-description"}
          onClick={() => (end ? open() : show(step + 1))}
        >
          <span key={step} className="next-symbol" aria-hidden="true">
            {end ? (
              <WhatsAppIcon size={27} />
            ) : (
              <NextIcon size={23} strokeWidth={1.7} />
            )}
          </span>
          <span className="next-copy">
            <span className="mono">
              {end ? (
                "WhatsApp"
              ) : (
                <>
                  {l ? "اگلا مرحلہ" : "Next"}
                  <i />
                  {next.label[l]}
                </>
              )}
            </span>
            <strong>
              {end
                ? l
                  ? "مرمت کروائیں"
                  : "Start a repair"
                : (next.preview ?? next.title)[l]}
            </strong>
          </span>
          <span className="next-arrow" aria-hidden="true">
            <ArrowRight size={21} strokeWidth={2.3} />
          </span>
        </button>
      </div>
    </section>
  );
}
