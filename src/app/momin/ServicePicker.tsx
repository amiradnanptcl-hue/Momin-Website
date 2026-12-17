import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { Check, ChevronRight, X } from "lucide-react";
import { Part, useModalDialog } from "./Details";
import { services } from "./content";

type Props = {
  l: number;
  index: number;
  close: () => void;
  select: (index: number) => void;
};

export function ServicePicker({ l, index, close, select }: Props) {
  const dialog = useModalDialog();
  const rows = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const current = rows.current?.querySelector<HTMLButtonElement>(
      '[aria-current="true"]',
    );
    current?.focus({ preventScroll: true });
    current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, []);

  function navigate(event: KeyboardEvent<HTMLDivElement>) {
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const at = buttons.indexOf(event.target as HTMLButtonElement);
    const across = matchMedia("(min-width: 760px)").matches ? 2 : 1;
    const direction = l ? -1 : 1;
    const target: Record<string, number> = {
      Home: 0,
      End: buttons.length - 1,
      ArrowUp: at - across,
      ArrowDown: at + across,
      ArrowLeft: at - direction,
      ArrowRight: at + direction,
    };
    if (!Object.hasOwn(target, event.key)) return;
    event.preventDefault();
    buttons[target[event.key]]?.focus();
  }
  return (
    <dialog
      ref={dialog}
      className="service-sheet"
      dir={l ? "rtl" : "ltr"}
      aria-labelledby="service-label"
      onCancel={close}
      onKeyDown={(event) => event.stopPropagation()}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="service-sheet-body">
        <div className="service-sheet-heading">
          <div>
            <div className="service-kicker mono">
              {l ? "آئی فون کی مرمت" : "Repair explorer"}
            </div>
            <h2 id="service-label">
              {l ? "سروس منتخب کریں" : "Choose a repair"}
            </h2>
          </div>
          <svg
            className="service-traces"
            viewBox="0 0 170 80"
            fill="none"
            aria-hidden="true"
          >
            <path d="M0 18H54L83 47H119L151 15H170M32 70H63L79 54H121L153 22H170M35 2H48L65 19H90L113 42M46 78H66L83 61H124L154 31H170" />
            <path d="M42 7H44L64 27H88L102 41M94 4L111 21H136L155 2" />
            <circle cx="102" cy="41" r="3" />
            <circle cx="90" cy="19" r="2.5" />
            <circle cx="63" cy="70" r="2.5" />
            <circle cx="136" cy="21" r="3" />
          </svg>
          <button
            type="button"
            aria-label={l ? "بند کریں" : "Close"}
            className="service-dismiss"
            onClick={close}
          >
            <X size={21} />
          </button>
        </div>
        <div ref={rows} className="service-options" onKeyDown={navigate}>
          {services.map((service, i) => (
            <button
              type="button"
              key={service.slug}
              data-service={service.slug}
              aria-current={i === index}
              onClick={() => select(i)}
            >
              <span className="service-art">
                <Part index={i} />
              </span>
              <span className="service-name">
                <strong>{service.title[l]}</strong>
                <span>{service.symptom[l]}</span>
              </span>
              <span className="service-mark" aria-hidden="true">
                {i === index ? (
                  <Check size={16} strokeWidth={3} />
                ) : (
                  <ChevronRight size={18} />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
