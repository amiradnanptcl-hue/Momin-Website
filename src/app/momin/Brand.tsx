import { useId } from "react";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

export function Brand({ onClick, l }: { onClick?: () => void; l: number }) {
  return (
    <a
      href="#top"
      aria-label={
        l
          ? "آئی فکس ریپیئر، مومن علی، راولپنڈی اور اسلام آباد"
          : "iFix Repair by Momin Ali, Rawalpindi and Islamabad"
      }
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
      <span className="brand-location" aria-hidden="true">
        {l ? "راولپنڈی" : "Rawalpindi"}
        <span>–</span>
        {l ? "اسلام آباد" : "Islamabad"}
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

// Original workshop mark. The open jaw of the spanner is cut into the fruit.
// The issuer's own printed mark is kept separately on the certificate viewer.
function RepairSeal() {
  const uid = useId();
  const paint = (name: string) => `url(#${uid}-${name})`;
  const body =
    "M44 24C53 24 57 17 70 20C76 21.5 81 25 84 30C66 41 69 62 88 69C85 79 77 91 69 93C60 95 54 88 45 88C38 88 33 93 27 92C24.5 92 22 91 20 89L41 66C52 69 63 61 62 49L61 47L52 56L44 54L42 46L51 37C38 34 28 44 31 57L11.6 78C2 61 1 42 11 29C17 21 26 18 34 21C38 22 41 24 44 24Z M45 19C45 9 53 2 64 1C64 11 56 19 45 19Z";
  const stamp =
    "M0-21C4-21 5-18 8-18C14-18 16-16 17-11C17-8 22-6 22 0S17 8 17 11C16 16 14 18 8 18C5 18 4 21 0 21S-5 18-8 18C-14 18-16 16-17 11C-17 8-22 6-22 0S-17-8-17-11C-16-16-14-18-8-18C-5-18-4-21 0-21Z";
  return (
    <svg
      className="repair-seal"
      viewBox="0 -1 102 102"
      aria-hidden="true"
      width="70"
      height="70"
    >
      <defs>
        <linearGradient id={uid + "-alloy"} x1=".07" y1=".09" x2=".8" y2=".89">
          <stop stopColor="#aaaeb1" />
          <stop offset=".26" stopColor="#fffefa" />
          <stop offset=".47" stopColor="#efede8" />
          <stop offset=".68" stopColor="#b8b9bd" />
          <stop offset=".92" stopColor="#f7f5ec" />
        </linearGradient>
        <linearGradient id={uid + "-enamel"} x1=".14" y1=".08" x2=".61" y2="1">
          <stop stopColor="#ffb36d" />
          <stop offset=".55" stopColor="#ff722e" />
          <stop offset="1" stopColor="#f95312" />
        </linearGradient>
        <linearGradient id={uid + "-light"}>
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".5" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <clipPath id={uid + "-edge"}>
          <path d={body} />
        </clipPath>
      </defs>
      <path d={body} transform="translate(0 1.5)" fill="#6a6662" />
      <path d={body} fill={paint("alloy")} stroke="#fff" strokeWidth=".9" />
      <g clipPath={paint("edge")}>
        <path
          className="seal-glint"
          d="M-52 0H-8L-56 101H-100Z"
          fill={paint("light")}
        />
      </g>
      <g transform="translate(77 76)">
        <path
          d={stamp}
          fill={paint("enamel")}
          stroke="#131312"
          strokeWidth="5"
          paintOrder="stroke"
        />
        <path
          d={stamp}
          fill="none"
          stroke="#ffd8a6"
          strokeOpacity=".63"
          strokeWidth="1.2"
        />
        <path
          className="seal-check"
          d="m-9 0 6 6L9-6"
          pathLength="1"
          stroke="#151210"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </g>
    </svg>
  );
}

export function TechnicianBadge({
  l,
  label,
  open,
}: {
  l: number;
  label: readonly [string, string];
  open: () => void;
}) {
  return (
    <button
      type="button"
      className="technician-badge"
      aria-haspopup="dialog"
      aria-label={
        l
          ? label.join(" ") +
            "۔ آئی فون فکس ٹریننگ سینٹر، لاہور کی لیول ۱ اور ۲ کی سند دیکھیں"
          : label.join(" ") +
            ". View Level 1 & 2 certificate from iPhone Fix Training Center, Lahore"
      }
      onClick={open}
    >
      <RepairSeal />
      <span className="technician-type">
        <strong>
          <span className="training-status">{label[0]}</span>{" "}
          <span className="training-role">{label[1]}</span>
        </strong>
        <span className="training-info">
          <span className="training-school">
            {l ? "آئی فون فکس" : "iPhone Fix"}
            <span className="training-location">
              {l ? " ٹریننگ سینٹر" : " Training Center"}
            </span>
          </span>
          <span className="training-level">
            {l ? "لیول ۱ اور ۲" : "Level 1 & 2"}
          </span>
          <ArrowUpRight
            className="seal-arrow"
            aria-hidden="true"
            size={16}
            strokeWidth={2}
          />
        </span>
      </span>
    </button>
  );
}
