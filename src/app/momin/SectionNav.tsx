import { useLayoutEffect, useRef } from "react";
import { nav } from "./content";
import { SectionIcon } from "./SectionIcon";
import "./section-nav.css";

export function SectionNav({ l, active }: { l: number; active: string }) {
  const bar = useRef<HTMLElement>(null);
  const light = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const rail = bar.current;
    const lamp = light.current;
    const link = rail?.querySelector<HTMLElement>("[aria-current]");
    if (!link || !rail || !lamp) return;
    // Measure only when the section, type or layout changes. Physical offsets
    // keep the light aligned when the order reverses in Urdu.
    const align = () => {
      if (!link.offsetWidth) return;
      lamp.style.width = link.offsetWidth + "px";
      lamp.style.transform = "translateX(" + link.offsetLeft + "px)";
    };
    align();
    const size = new ResizeObserver(align);
    size.observe(rail);
    size.observe(link);
    return () => size.disconnect();
  }, [active, l]);

  return (
    <nav
      className="section-nav"
      ref={bar}
      aria-label={l ? "مرکزی مینو" : "Main navigation"}
    >
      <span className="section-light" ref={light} aria-hidden="true" />
      {nav.map(([id, en, ur]) => (
        <a
          key={id}
          href={"#" + id}
          aria-current={active === id ? "location" : undefined}
        >
          <SectionIcon section={id} />
          {l ? ur : en}
        </a>
      ))}
    </nav>
  );
}
