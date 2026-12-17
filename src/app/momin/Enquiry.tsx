import { useCallback, useState, useRef, useEffect } from "react";
import {
  ChevronDown,
  Smartphone,
  ScanLine,
  ArrowUpRight,
  MessageSquareText,
  Check,
  Copy,
  RotateCcw,
  LockKeyhole,
} from "lucide-react";
import { models, services, whatsapp, urNumber } from "./content";
import Image from "next/image";
import { WhatsAppIcon } from "./Details";

// Notes live only in this tab's React state. Do not persist phone problems
// or include them in URLs, analytics or storage on our site.
type Draft = { issue: number; model: string; notes: Record<number, string> };
const blank: Draft = { issue: -1, model: "", notes: {} };
export function useRequest() {
  const [draft, update] = useState<Draft>(blank);
  const [touched, mark] = useState(false);
  function start(issue: number, explicit = false) {
    if (explicit || !touched) update((d) => ({ ...d, issue }));
  }
  const edit = useCallback((field: Partial<Draft>) => {
    update((d) => ({ ...d, ...field }));
    mark(true);
  }, []);
  function clear() {
    update(blank);
    mark(false);
  }
  return { draft, touched, edit, start, clear };
}
function messageFor(d: Draft, l: number) {
  const name = services[d.issue]?.title[l];
  const note = d.notes[d.issue]?.trim();
  const lines = l
    ? [
        "السلام علیکم مومن صاحب! مجھے اپنا فون چیک کروانا ہے۔",
        d.model && "ماڈل: " + d.model,
        name && "مسئلہ: " + name,
        note,
        "مفت جانچ کے لیے فون کب اور کہاں پہنچاؤں؟",
      ]
    : [
        "Hi Momin, I’d like a free diagnosis.",
        d.model && "Device — " + d.model,
        name && "Issue — " + name,
        note,
        "How can I arrange an inspection?",
      ];
  return lines.filter(Boolean).join("\n");
}

export function Enquiry({
  l,
  request,
}: {
  l: number;
  request: ReturnType<typeof useRequest>;
}) {
  const { draft, edit, touched, clear } = request;
  const { issue, notes, model } = draft;
  const text = messageFor(draft, l);
  const [copied, status] = useState<"idle" | "done" | "manual">("idle");
  const message = useRef<HTMLParagraphElement>(null);
  const [undo, saveUndo] = useState<Draft | null>(null);

  const [preview, review] = useState(false);
  useEffect(() => {
    if (copied === "idle") return;
    const timer = setTimeout(() => status("idle"), 2400);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      status("done");
    } catch {
      if (message.current) {
        const range = document.createRange();
        range.selectNodeContents(message.current);
        window.getSelection()?.removeAllRanges();
        window.getSelection()?.addRange(range);
      }
      status("manual");
    }
  }
  function change(fields: Partial<Draft>) {
    edit(fields);
    status("idle");
    saveUndo(null);
  }
  const details = notes[issue] || "";

  function switchIssue(next: number) {
    // Carry a general description into the first specific request without
    // copying private details between unrelated repair categories.
    change({
      issue: next,
      notes:
        issue === -1 && notes[next] === undefined
          ? { ...notes, [next]: details }
          : notes,
    });
  }
  function togglePreview() {
    review(!preview);
    if (!preview)
      requestAnimationFrame(() =>
        message.current
          ?.closest(".draft-preview")
          ?.scrollIntoView({ block: "nearest", behavior: "instant" }),
      );
  }
  const example = [
    ["Where is the screen damaged?", "اسکرین کس جگہ سے ٹوٹی ہے؟"],
    [
      "How long does a full charge last?",
      "مکمل چارج کے بعد بیٹری کتنی دیر چلتی ہے؟",
    ],
    [
      "What happens when you press the power button?",
      "پاور بٹن دبانے پر کیا ہوتا ہے؟",
    ],
    ["When did the problem start?", "مسئلہ کب سے ہے؟"],
    [
      "Does the cable need to be held at an angle?",
      "کیا کیبل ایک خاص زاویے پر لگانی پڑتی ہے؟",
    ],
    ["Does it charge with a cable?", "کیا کیبل سے فون چارج ہو جاتا ہے؟"],
    ["Which connection cuts out?", "کون سا کنکشن بار بار ٹوٹتا ہے؟"],
    ["Where does your iPhone get stuck?", "فون آن ہوتے وقت کہاں اٹک جاتا ہے؟"],
  ][issue]?.[l];
  return (
    <div className="repair-request">
      <div className="request-intro">
        <div
          className="request-device"
          aria-hidden="true"
          key={issue}
          data-issue={issue}
        >
          <Image
            src={
              issue > 0
                ? "/lab/mobile-" + issue + ".webp"
                : issue === 0
                  ? "/lab/exploded.webp"
                  : "/lab/teardown-880.webp"
            }
            width={720}
            height={616}
            alt=""
            loading="eager"
            draggable={false}
          />
        </div>
        <div className="request-title">
          <div className="mono kicker">{l ? "مفت جانچ" : "Free diagnosis"}</div>
          <h3 className="display">
            {l ? "مرمت کی درخواست" : "Repair request"}
          </h3>
        </div>
        <p>
          {l
            ? "میں پہلے خرچ بتاؤں گا۔ مرمت آپ کی اجازت سے ہی ہو گی۔"
            : "I’ll quote the repair first. Work starts only with your approval."}
        </p>
      </div>
      <div className="request-form">
        <div className="request-fields">
          <label className="request-row">
            <span className="request-icon">
              <Smartphone strokeWidth={1.75} />
            </span>
            <span>{l ? "ماڈل" : "Device model"}</span>
            <select
              dir={l && model ? "ltr" : undefined}
              value={model}
              onChange={(e) => change({ model: e.target.value })}
            >
              <option value="">
                {l ? "دوسرا ماڈل یا معلوم نہیں" : "Other or not sure"}
              </option>
              {models.map((m) => (
                <option value={m} key={m} dir="ltr">
                  {m}
                </option>
              ))}
            </select>
            <ChevronDown size={18} />
          </label>
          <label className="request-row">
            <span className="request-icon">
              <ScanLine strokeWidth={1.75} />
            </span>
            <span>{l ? "کیا مسئلہ ہے؟" : "What needs fixing?"}</span>
            <select
              value={issue}
              onChange={(e) => switchIssue(Number(e.target.value))}
            >
              <option value={-1}>
                {l ? "خرابی معلوم نہیں" : "Help me identify it"}
              </option>
              {services.map((s, i) => (
                <option value={i} key={s.slug}>
                  {s.title[l]}
                </option>
              ))}
            </select>
            <ChevronDown size={18} />
          </label>
        </div>
        <label className="request-note">
          <span>
            {l ? "مزید تفصیل" : "What happened?"}{" "}
            <em>{l ? "(اختیاری)" : "(optional)"}</em>
            <bdi dir="ltr">
              {l
                ? urNumber(details.length + " / 350")
                : details.length + " / 350"}
            </bdi>
          </span>
          <textarea
            rows={2}
            maxLength={350}
            autoComplete="off"
            spellCheck={false}
            value={details}
            dir={details ? "auto" : l ? "rtl" : "ltr"}
            onChange={(e) =>
              change({ notes: { ...notes, [issue]: e.target.value } })
            }
            placeholder={
              example ??
              (l
                ? "مثلاً فون گرا تو اسکرین بند ہو گئی۔"
                : "e.g. The screen went black after a drop.")
            }
          />
        </label>
        <div className="draft-actions">
          <button
            aria-expanded={preview}
            aria-controls="draft-preview"
            onClick={togglePreview}
          >
            <MessageSquareText size={16} />
            {preview
              ? l
                ? "پیغام چھپائیں"
                : "Hide message"
              : l
                ? "پیغام دیکھیں"
                : "Preview message"}
            <ChevronDown size={15} />
          </button>
          {touched ? (
            <button
              onClick={() => {
                saveUndo(draft);
                clear();
                status("idle");
              }}
            >
              {l ? "سب مٹائیں" : "Clear"}
            </button>
          ) : (
            undo && (
              <button onClick={() => change(undo)}>
                <RotateCcw size={14} />
                {l ? "واپس لائیں" : "Undo"}
              </button>
            )
          )}
        </div>
        <div id="draft-preview" className="draft-preview" hidden={!preview}>
          <p dir={l ? "rtl" : "ltr"} ref={message}>
            {text}
          </p>
          <button onClick={copy} aria-live="polite">
            {copied === "done" ? <Check size={16} /> : <Copy size={16} />}
            {copied === "manual"
              ? l
                ? "منتخب متن کاپی کریں"
                : "Select Copy on your device"
              : copied === "done"
                ? l
                  ? "پیغام کاپی ہو گیا"
                  : "Copied"
                : l
                  ? "پیغام کاپی کریں"
                  : "Copy message"}
          </button>
        </div>
        <div className="request-end">
          <a
            className="send-request"
            href={whatsapp + "?text=" + encodeURIComponent(text)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="request-bezel">
              <WhatsAppIcon size={26} />
            </span>
            {l ? "واٹس ایپ کھولیں" : "Continue on WhatsApp"}
            <ArrowUpRight size={20} />
          </a>
          <small>
            <LockKeyhole size={13} />
            {l
              ? "پاس ورڈ، پاس کوڈ یا تصدیقی کوڈ ہرگز نہ لکھیں۔"
              : "Never include passwords, passcodes or verification codes."}
          </small>
        </div>
      </div>
    </div>
  );
}
