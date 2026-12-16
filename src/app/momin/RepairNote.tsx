import { useId, useLayoutEffect, useRef, useState } from "react";
import anchors from "./anchors.json";
import {
  Antenna,
  BatteryFull,
  CircuitBoard,
  Cpu,
  HardDrive,
  Smartphone,
  Usb,
  X,
  Zap,
} from "lucide-react";
import { services } from "./content";

// The renderer projects the physical contact points into the same image plane
// as the rendered fallback. Keep only the note placement and glyphs here.
const views = [
  { corner: "tl", icon: Smartphone },
  { corner: "tr", icon: BatteryFull },
  { corner: "tl", icon: CircuitBoard },
  { corner: "tl", icon: Cpu },
  { corner: "bl", icon: Usb },
  { corner: "tr", icon: Zap },
  { corner: "bl", icon: Antenna },
  { corner: "bl", icon: HardDrive },
] as const;

export function RepairNote({ index, l }: { index: number; l: number }) {
  const description = useId();
  const [open, setOpen] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const wire = useRef<SVGPathElement>(null);
  const view = views[index],
    service = services[index];

  useLayoutEffect(() => {
    const el = root.current!,
      box = card.current!;
    const place = () => {
      const w = el.clientWidth,
        h = el.clientHeight;
      const width = box.offsetWidth,
        height = box.offsetHeight;
      const image = el.parentElement!.querySelector<HTMLElement>(".specimen")!;
      const fit = Math.min(image.clientWidth / 1256, image.clientHeight / 1074);
      const [px, py] = anchors[index];
      const x = w / 2 + (px - 50) * 12.56 * fit;
      const y =
        image.offsetTop + image.clientHeight / 2 + (py - 50) * 10.74 * fit;
      const edge = Math.min(18, Math.round(w * 0.036));
      let top = view.corner[0] === "t";
      let left = view.corner[1] === "l";
      // Use the opposite edge on short or narrow screens.
      if (
        (top ? y : h - y) < height + edge + 25 &&
        (left ? x : w - x) < width + edge + 25
      ) {
        if (Math.max(y, h - y) >= height + edge + 25) top = y > h / 2;
        else if (Math.max(x, w - x) >= width + edge + 25) left = x > w / 2;
        else top = y > h / 2;
      }
      const dx = left ? edge : w - width - edge;
      const dy = top ? (index === 0 ? 5 : edge) : h - height - edge;
      const endX = dx + width * (left ? 0.27 : 0.73);
      const endY = dy + (top ? height : 0);
      const kneeY = y + (endY - y) * 0.64;
      const kneeX =
        x +
        Math.sign(endX - x) * Math.min(Math.abs(endX - x), Math.abs(kneeY - y));
      box.style.left = dx + "px";
      box.style.top = dy + "px";
      box.style.transformOrigin =
        (left ? "27%" : "73%") + (top ? " bottom" : " top");
      pin.current!.style.left = x + "px";
      pin.current!.style.top = y + "px";
      wire.current!.setAttribute(
        "d",
        `M${x} ${y} L${kneeX} ${kneeY} H${endX} V${endY}`,
      );
      el.dataset.visible = "true";
    };
    const observer = new ResizeObserver(place);
    observer.observe(el);
    observer.observe(box);
    place();
    return () => observer.disconnect();
  }, [index, view]);
  const dismiss = () => {
    setOpen(false);
    pin.current?.focus({ preventScroll: true });
  };
  return (
    <div
      ref={root}
      className="repair-note"
      data-open={open}
      data-view={index}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          dismiss();
        }
      }}
    >
      <svg aria-hidden="true" className="repair-lead">
        <path ref={wire} pathLength="1" />
      </svg>
      <button
        className="repair-pin"
        type="button"
        ref={pin}
        aria-label={service.part[l]}
        aria-expanded={open}
        aria-controls={description}
        onClick={() => setOpen(!open)}
      >
        <span />
      </button>
      <div
        className="repair-card"
        ref={card}
        dir={l ? "rtl" : "ltr"}
        id={description}
        inert={!open}
      >
        <div className="repair-caption">
          <view.icon size={16} strokeWidth={1.8} aria-hidden="true" />
          <strong>{service.part[l]}</strong>
          <button
            type="button"
            aria-label={l ? "تفصیل بند کریں" : "Hide repair note"}
            onClick={dismiss}
          >
            <X size={15} />
          </button>
        </div>
        <p>{service.fix[l]}</p>
      </div>
    </div>
  );
}
