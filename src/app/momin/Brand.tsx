import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export function Brand({ onClick, l }: { onClick?: () => void; l: number }) {
  return (
    <a
      href="#top"
      aria-label={l ? "آئی فکس ریپیئر، مومن علی" : "iFix Repair by Momin Ali"}
      className="brand"
      onClick={onClick}
    >
      <span className="brand-art" aria-hidden="true">
        <Image
          src="/studio/ifix-repair.svg"
          alt=""
          width={90}
          height={40}
          loading="eager"
        />
        <span className="brand-shine" />
      </span>
    </a>
  );
}

// Stethoscope emblem printed on Momin’s iPhone Fix certificate.
export function TrainingMark() {
  return (
    <svg
      className="technician-emblem"
      viewBox="80 84 226 262"
      width="40"
      height="46"
      aria-hidden="true"
      fill="currentColor"
    >
      <path d="M203 150C203 117 224 94 255 89C256 118 234 147 203 150Z" />
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="14"
        strokeLinejoin="round"
        d="M162 138C132 138 112 147 112 173C112 198 149 201 180 178M112 177C84 205 85 255 108 297C123 325 138 336 157 336C178 336 183 319 198 319C214 319 219 336 239 336C265 336 285 309 296 282C256 262 248 209 283 177C255 153 216 178 202 214"
      />
      <circle cx="175" cy="139" r="10.5" />
      <circle cx="188" cy="169" r="10.5" />
      <circle className="technician-sensor" cx="199" cy="238" r="21.5" />
    </svg>
  );
}

export function TechnicianBadge({
  l,
  label,
  open,
}: {
  l: number;
  label: string;
  open: () => void;
}) {
  return (
    <button
      type="button"
      className="technician-badge"
      aria-haspopup="dialog"
      aria-label={
        l
          ? label +
            "۔ آئی فون فکس ٹریننگ سینٹر، لاہور کی لیول ۱ اور ۲ کی سند دیکھیں"
          : label +
            ". View Level 1 & 2 certificate from iPhone Fix Training Center, Lahore"
      }
      onClick={open}
    >
      <TrainingMark />
      <span className="technician-type">
        <strong>{label}</strong>
        <span>
          {l ? "آئی فون فکس" : "iPhone Fix"}
          <i aria-hidden="true" />
          {l ? "لیول ۱ اور ۲" : "Level 1 & 2"}
          <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2} />
        </span>
      </span>
    </button>
  );
}
