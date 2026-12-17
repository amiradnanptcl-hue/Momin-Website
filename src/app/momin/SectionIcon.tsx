import type { nav } from "./content";

// A small set of two-colour drawings, all on the same 32-unit grid.
export function SectionIcon({ section }: { section: (typeof nav)[number][0] }) {
  return (
    <svg
      className="section-icon"
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {section === "top" && (
        <>
          <rect x="2.5" y="5.5" width="27" height="21" rx="5" />
          <circle cx="11" cy="13" r="3.2" />
          <path d="M5.7 22c.8-5.3 9.8-5.3 10.6 0" />
          <path className="copper" d="M20 12.5h5M20 17h3.3" />
        </>
      )}
      {section === "services" && (
        <>
          <path d="M3.9 12.6q-2.7-1.5 0-3.1l9-5.3q3.1-1.9 6.2 0l9 5.3q2.7 1.6 0 3.1l-9 5.3q-3.1 1.8-6.2 0z" />
          <path className="copper" d="m3 16.6 10 5.8q3 1.7 6 0l10-5.8" />
          <path d="m3 21.5 10 5.8q3 1.7 6 0l10-5.8" />
        </>
      )}
      {section === "gallery" && (
        <>
          <g transform="rotate(-34 13 11)">
            <rect x="9" y="4" width="8" height="13" rx="2" />
            <path d="M11.5 1.5h3M11.5 19.5h3" />
          </g>
          <path d="M7.8 10.2A9.6 9.6 0 0 0 13 27.9M5 28h22M16 24h10" />
          <path className="copper" d="m22 13 3-2.5M23.7 17h4.5M22.7 20.5l2 1" />
        </>
      )}
      {section === "process" && (
        <>
          <circle cx="6.6" cy="8" r="3.4" />
          <path d="M10 8h12.5a4 4 0 1 1 0 8h-13a4 4 0 1 0 0 8h6.8" />
          <path className="copper" d="m20 24 3.2 3.2 6-7" strokeWidth="2.3" />
        </>
      )}
      {section === "checkup" && (
        <>
          <rect x="8" y="2.5" width="16" height="27" rx="4" />
          <path d="M14 5.5h4M14 26.5h4" />
          <path className="copper" d="M2 16h9l3-6 4 12 3-6h9" />
        </>
      )}
      {section === "faq" && (
        <>
          <path d="M12 24H9l-5.5 4 .9-7.1A10.9 10.9 0 0 1 3 15.5v-1.8C3 7.8 6.7 4 13 4h3.4C22.8 4 26 7.7 26 13.5" />
          <path d="M18.5 24.7c-3.7-4.7.1-10.2 5.4-9.4 4.8.5 6.5 5.4 4.4 9l.8 4.1-4.3-1.8c-2.3.5-5-.1-6.3-1.9Z" />
          <path
            className="copper"
            d="M10.7 11.3c.8-4.2 7.3-3.3 6.7.7-.3 2-3.6 2-3.6 4M13.8 19h.03"
            strokeWidth="2.1"
          />
        </>
      )}
    </svg>
  );
}
