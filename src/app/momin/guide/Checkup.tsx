import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Check,
  ChevronRight,
  ShieldAlert,
  Grid2X2,
  Activity,
  Power,
  Droplets,
  Fingerprint,
  BatteryLow,
  RotateCcw,
  X,
} from "lucide-react";
import { urNumber } from "../content";
import { device, support } from "./device";
import { Diagram } from "./Diagram";
import { paths, icons, type Picture } from "./paths";
import { References, internalDiagram } from "./References";
import Image from "next/image";
import { ModelPicker } from "./ModelPicker";
import { BenchNotes } from "./BenchNotes";
import "./checkup.css";
import "./atlas.css";

import { defaultPhone } from "./artwork";
import { renderPath } from "./Spatial";
import type { Pose } from "./rig";
import "./inspection.css";

type Props = {
  l: number;
  draft: boolean;
  enquire: (model: string, category: number, note: string) => void;
};
const thumbnails: Partial<Record<Picture, Pose>> = {
  charge: "port",
  power: "front",
  screen: "front",
  battery: "inside",
  camera: "back",
  water: "port",
};
const signals = {
  power: Power,
  screen: Fingerprint,
  battery: BatteryLow,
  water: Droplets,
};
type Stage = "choose" | "steps" | "resolved" | "service" | "danger";
export function Checkup({ l, draft, enquire }: Props) {
  const [name, model] = useState("");
  const [symptom, symptomSet] = useState<Picture>();
  const [stage, stageSet] = useState<Stage>("choose");
  const [index, stepSet] = useState(0);
  const [all, expand] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  // A saved Urdu preference is applied after hydration. Its font metrics
  // change the height of the sections above a direct link to this guide.
  useEffect(() => {
    if (location.hash !== "#checkup") return;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    for (const event of ["pointerdown", "wheel", "keydown", "touchstart"]) {
      window.addEventListener(event, cancel, {
        once: true,
        passive: true,
        signal: controller.signal,
      });
    }
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready;
      if (controller.signal.aborted || location.hash !== "#checkup") return;
      const section = shell.current?.closest("section");
      if (section && Math.abs(section.getBoundingClientRect().top - 75) > 4) {
        section.scrollIntoView({ block: "start", behavior: "instant" });
      }
      cancel();
    });
    return () => {
      cancelAnimationFrame(frame);
      cancel();
    };
  }, []);
  const d = useMemo(() => device(name), [name]);
  const menu = useMemo(() => paths(d), [d]);
  const path = menu.find((p) => p.id === symptom);
  const step = path?.steps[index];
  const total = path?.steps.length ?? 0;
  const solved = stage === "resolved",
    service = stage === "service",
    danger = stage === "danger",
    atHome = stage === "choose";
  const needsModel = stage === "steps" && step?.pic === "restart" && !name;
  const pic = danger
    ? "hazard"
    : solved
      ? "solved"
      : service
        ? "inspect"
        : needsModel
          ? "guide"
          : step?.pic;
  const number = (i: number) => (l ? urNumber(i) : String(i));
  const focus = () => {
    requestAnimationFrame(() => {
      const pane = shell.current;
      if (!pane) return;
      pane
        .querySelector<HTMLElement>(".guide-focus")
        ?.focus({ preventScroll: true });
      const r = pane.getBoundingClientRect();
      if (r.top < 68 || r.bottom > window.innerHeight)
        pane.scrollIntoView({ block: "start", behavior: "instant" });
    });
  };
  function begin(id?: Picture) {
    symptomSet(id);
    stepSet(0);
    stageSet(id ? "steps" : "choose");
    expand(false);
    focus();
  }
  function move(next: Stage, i = index) {
    stepSet(i);
    stageSet(next);
    focus();
  }
  function changeModel(value: string) {
    const pending = needsModel;
    const keep = symptom && paths(device(value)).some((p) => p.id === symptom);
    model(value);
    if (danger) return;
    if (!keep) {
      symptomSet(undefined);
      stageSet("choose");
      stepSet(0);
      return;
    }
    if (!pending) {
      stepSet(0);
      stageSet("steps");
    } else focus();
  }
  const goBack = () => {
    if (danger) begin();
    else if (solved || service) move("steps");
    else if (index) move("steps", index - 1);
    else begin();
  };

  const diagram =
    service && d.entry?.manual ? internalDiagram(d.entry.manual) : undefined;
  const result = solved ? step?.reason : service ? path?.service : undefined;
  const intro = danger
    ? l
      ? "فون استعمال نہ کریں"
      : "Stop using the phone"
    : solved
      ? l
        ? "مسئلہ حل ہو گیا"
        : "It’s working again"
      : service
        ? l
          ? "معائنہ کروائیں"
          : "Get it checked"
        : needsModel
          ? l
            ? "اپنا ماڈل منتخب کریں"
            : "Which iPhone is it?"
          : step?.title[l];
  const description = danger
    ? l
      ? "فون چارج نہ کریں، نہ دبائیں اور نہ کھولیں۔ دھواں، سسکار یا شعلہ ہو تو فوراً دور ہو جائیں اور مقامی ایمرجنسی سروس کو بلائیں۔ سوجی ہوئی بیٹری تربیت یافتہ ماہر کو دکھائیں۔"
      : "Don’t charge, press or open it. If it’s smoking, hissing or on fire, move away and call local emergency services. Have a trained technician handle a swollen battery."
    : needsModel
      ? l
        ? "ری اسٹارٹ کرنے کے لیے بٹن ہر ماڈل میں مختلف ہیں۔ درست خاکہ دیکھنے کے لیے ماڈل منتخب کریں۔"
        : "The button sequence varies by model. Choose yours for the right restart steps."
      : (result?.[l] ?? step?.text[l]);
  const Icon = symptom ? icons[symptom] : ShieldAlert;
  const deviceMenu = <ModelPicker value={name} l={l} onSelect={changeModel} />;
  const identify = (
    <a
      className="find-model"
      href={support + "108044"}
      target="_blank"
      rel="noreferrer"
    >
      {l ? "ماڈل پہچانیں" : "Find my model"}
      <ArrowUpRight size={15} />
    </a>
  );
  return (
    <section id="checkup" className="checkup" aria-labelledby="guide-heading">
      <div className="page-width">
        <div className="check-heading">
          <div>
            <div className="kicker mono">
              <Activity size={20} />
              {l ? "خرابی کی جانچ" : "Troubleshooting guide"}
            </div>
            <h2 id="guide-heading" className="display">
              {l ? (
                "آئی فون چیک کریں"
              ) : (
                <>
                  iPhone <i>Checkup</i>
                </>
              )}
            </h2>
          </div>
          {!needsModel && (
            <div className="check-model">
              {deviceMenu}
              {identify}
            </div>
          )}
        </div>
        <div className="check-shell" ref={shell} data-home={atHome}>
          <Diagram
            key={[name, symptom, index, stage].join("-")}
            d={d}
            l={l}
            pic={pic}
            issue={symptom}
            start={begin}
          />
          <div className="check-panel">
            {atHome ? (
              <div className="check-menu">
                <h3 className="guide-focus" tabIndex={-1}>
                  {l ? "کیا مسئلہ ہے؟" : "What’s wrong?"}
                </h3>
                <p>
                  {l
                    ? "تصویر میں پرزے پر ٹیپ کریں یا نیچے مسئلہ منتخب کریں۔"
                    : "Tap a part on the phone or choose a symptom."}
                </p>
                <div className="symptom-list">
                  {menu.slice(0, all ? undefined : 6).map((m) => {
                    const Glyph = icons[m.id];
                    const thumb = thumbnails[m.id];
                    const Signal = signals[m.id as keyof typeof signals];
                    const code = (d.entry ?? defaultPhone.entry)!.docs[0];
                    return (
                      <button
                        type="button"
                        key={m.id}
                        data-path={m.id}
                        onClick={() => begin(m.id)}
                      >
                        {thumb ? (
                          <span className="symptom-visual" aria-hidden="true">
                            <Image
                              unoptimized
                              width={1092}
                              height={700}
                              src={renderPath(code, thumb)}
                              alt=""
                            />
                            {Signal && <Signal />}
                          </span>
                        ) : (
                          <Glyph size={21} />
                        )}
                        <span>{m.name[l]}</span>
                        {!thumb && <ChevronRight size={15} />}
                      </button>
                    );
                  })}
                </div>
                <button
                  className="check-more"
                  aria-expanded={all}
                  onClick={() => {
                    expand(!all);
                    if (all) focus();
                    else
                      requestAnimationFrame(() => {
                        const row =
                          shell.current?.querySelector<HTMLButtonElement>(
                            ".symptom-list button:nth-child(7)",
                          );
                        if (!row) return;
                        row.focus({ preventScroll: true });
                        if (
                          row.getBoundingClientRect().bottom >
                          window.innerHeight - 80
                        )
                          row.scrollIntoView({
                            block: "start",
                            behavior: "instant",
                          });
                      });
                  }}
                >
                  <Grid2X2 size={17} />
                  {all
                    ? l
                      ? "کم دکھائیں"
                      : "Show fewer"
                    : l
                      ? "تمام مسائل دیکھیں"
                      : "All symptoms"}
                  {!all && (
                    <span className="issue-count">{number(menu.length)}</span>
                  )}
                  <ChevronDown size={16} />
                </button>
              </div>
            ) : (
              <div className="check-reading">
                <div className="check-stephead">
                  <button
                    onClick={goBack}
                    className="check-back"
                    aria-label={l ? "واپس" : "Back"}
                  >
                    <ArrowLeft size={19} />
                  </button>
                  <span>
                    <Icon size={18} />
                    {danger
                      ? l
                        ? "بیٹری کی حفاظت"
                        : "Battery safety"
                      : path?.name[l]}
                  </span>
                  <button
                    onClick={() => begin()}
                    className="check-close"
                    aria-label={l ? "تمام مسائل" : "Choose another symptom"}
                  >
                    <X size={19} />
                  </button>
                </div>
                {path && !danger && (
                  <div className="check-progress">
                    <span className="mono">
                      {service || solved
                        ? l
                          ? "نتیجہ"
                          : "Result"
                        : l
                          ? "مرحلہ " +
                            number(index + 1) +
                            " از " +
                            number(total)
                          : "Check " +
                            number(index + 1) +
                            " / " +
                            number(total)}
                    </span>
                    {path.steps.map((s, i) => (
                      <i
                        key={i}
                        data-passed={solved || service || i <= index}
                      />
                    ))}
                  </div>
                )}
                <div
                  className="check-copy"
                  key={stage + index}
                  aria-live="polite"
                  aria-atomic="true"
                >
                  <h3 tabIndex={-1} className="guide-focus">
                    {intro}
                  </h3>
                  <p>{description}</p>
                </div>
                {needsModel ? (
                  <div className="model-needed">
                    {deviceMenu}
                    {identify}
                  </div>
                ) : (
                  <div className="check-actions">
                    {stage === "steps" ? (
                      <>
                        <button
                          className="pill primary advance"
                          onClick={() =>
                            index + 1 === total
                              ? move("service")
                              : move("steps", index + 1)
                          }
                        >
                          {step?.reason
                            ? l
                              ? "مسئلہ برقرار ہے"
                              : "Still an issue"
                            : index + 1 === total
                              ? l
                                ? "اگلا قدم"
                                : "What next?"
                              : l
                                ? "آگے"
                                : "Next check"}
                          <ArrowRight />
                        </button>
                        {step?.reason && (
                          <button
                            className="pill relief"
                            onClick={() => move("resolved")}
                          >
                            <Check />
                            {l ? "ٹھیک ہو گیا" : "It works"}
                          </button>
                        )}
                        {(symptom === "charge" || symptom === "alert") &&
                          index === 0 && (
                            <button
                              className="wet-guide"
                              onClick={() => begin("water")}
                            >
                              {l ? "پورٹ گیلی ہے؟" : "Wet port?"}
                              <ChevronRight size={16} />
                            </button>
                          )}
                      </>
                    ) : (
                      <>
                        {service && path && (
                          <button
                            className="pill primary ask-bench"
                            onClick={() =>
                              enquire(
                                name,
                                path.category ?? -1,
                                l
                                  ? "فون کا مسئلہ — " + path.name[1]
                                  : "Symptom — " + path.name[0],
                              )
                            }
                          >
                            {draft
                              ? l
                                ? "درخواست دیکھیں"
                                : "Review existing draft"
                              : d.service
                                ? l
                                  ? "مومن سے پوچھیں"
                                  : "Ask Momin"
                                : l
                                  ? "ماڈل کی تصدیق"
                                  : "Check availability"}
                            <ArrowUpRight />
                          </button>
                        )}
                        <button
                          className={service ? "check-again" : "pill primary"}
                          onClick={() => begin()}
                        >
                          <RotateCcw size={16} />
                          {l ? "نئی جانچ" : "Start over"}
                        </button>
                      </>
                    )}
                  </div>
                )}
                {path && !solved && !needsModel && !danger && (
                  <BenchNotes key={path.id} issue={path.id} d={d} l={l} />
                )}
                {diagram && (
                  <a
                    className="check-source check-internal"
                    href={support + diagram}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {l ? "اندرونی خاکہ" : "Parts diagram"}
                    <ArrowUpRight size={15} />
                  </a>
                )}
                {!danger && path && (
                  <a
                    className="check-source"
                    target="_blank"
                    rel="noreferrer"
                    href={
                      support +
                      (step?.pic === "restart" &&
                      !d.chord &&
                      d.name &&
                      !service &&
                      !solved
                        ? "guide/iphone/iph8903c3ee6/ios"
                        : path.source)
                    }
                  >
                    {l ? "ایپل کی ہدایات" : "View Apple’s steps"}
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="check-foot">
          {!danger && (
            <button
              className="check-danger"
              onClick={() => {
                symptomSet(undefined);
                move("danger", 0);
              }}
            >
              <ShieldAlert size={18} />
              {l
                ? "بیٹری پھولی ہے یا دھواں ہے؟ استعمال روک دیں"
                : "Swelling or smoke? Stop using the phone"}
              <ChevronRight size={16} />
            </button>
          )}
          <References d={d} l={l} path={path} hazard={danger} />
        </div>
      </div>
    </section>
  );
}
