import Image from "next/image";
import { Fingerprint, PhoneCall, VolumeX, Zap } from "lucide-react";
import { icons, type Picture } from "./paths";
import { renderPath, symptomFrame } from "./framing";

function FaultDetail({ fault }: { fault: Picture }) {
  switch (fault) {
    case "camera":
    case "charge":
      return null;
    case "screen":
      return <Fingerprint />;
    case "speaker":
      return <VolumeX />;
    case "sensor":
      return <PhoneCall />;
    case "wireless":
      return <Zap />;
    case "glass":
      return (
        <svg
          viewBox="0 0 160 104"
          className="fault-detail"
          fill="none"
          stroke="#f1f7ff"
        >
          <path d="M41 4 53 22 63 26 74 44 87 25 89 16 101 1 M74 44 59 41 40 46 25 44 M74 44 64 56 64 66 50 81 39 104 M74 44 80 60 88 65 91 83 108 104 M74 44 93 42 101 47 119 47 143 57 M74 44 98 33 103 27 127 22" />
          <path
            opacity=".75"
            d="M69 37 79 36 85 39 83 43 85 52 80 60 70 57 64 56 63 48 59 41 63 36 69 37 M63 26 65 17 62 9 M40 46 31 56 M53 22 45 19 M80 60 73 71 76 79 69 94 M91 83 106 80 119 87 M87 25 99 17 M101 47 114 66 125 72 M93 42 85 52 107 66 M64 66 58 60 44 65 M74 44 42 29 M74 44 72 23 M74 44 52 57 M74 44 101 54"
            strokeWidth=".7"
          />
          <path d="m74 44-6-7 7 5 5-3-3 5 5 3-7-1-4 7 1-8-6-2Z" fill="white" />
        </svg>
      );
    case "mic":
      return (
        <svg
          viewBox="0 0 160 104"
          className="fault-detail"
          stroke="#ff8451"
          strokeLinecap="round"
        >
          {[4, 12, 23, 10, 39, 25, 12, 46, 32, 18, 8, 19, 8, 4].map(
            (height, i) => (
              <path
                key={i}
                d={`M${37 + i * 6.6} ${50 - height / 2}v${height}`}
              />
            ),
          )}
        </svg>
      );
    case "signal":
      return (
        <svg viewBox="0 0 160 104" className="fault-detail">
          <g transform="translate(55,34) rotate(-9 26 20)">
            {[11, 20, 29, 38].map((h, i) => (
              <rect
                key={i}
                x={i * 13}
                y={40 - h}
                width="9"
                height={h}
                rx="3"
                fill="#f9f9fc"
              />
            ))}
            <path d="M-3 4 54 46" stroke="#141414" strokeWidth="10" />
            <path
              d="M-3 4 54 46"
              stroke="#ff683d"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </svg>
      );
    case "buttons":
      return <span className="button-target" />;
    case "display":
      return <span className="pixel-lines" />;
    case "limit":
      return (
        <svg viewBox="0 0 160 104" className="fault-detail">
          <g transform="translate(39,35)">
            <rect
              width="77"
              height="36"
              rx="9"
              stroke="#c2c8c9"
              fill="#28282a"
              strokeWidth="2"
            />
            <path d="M81 12v12q8-6 0-12" fill="#bfc0c4" />
            <rect x="3" y="3" width="57" height="30" rx="6" fill="#56e689" />
            <text
              x="32"
              y="26"
              fontSize="23"
              textAnchor="middle"
              fontWeight="700"
              fill="#092516"
            >
              80
            </text>
          </g>
        </svg>
      );
    case "flash":
      return <span className="flash-flare" />;
    default: {
      const Icon = icons[fault];
      return <Icon />;
    }
  }
}

export function SymptomVisual({
  code,
  fault,
}: {
  code: number;
  fault: Picture;
}) {
  const frame = symptomFrame(code, fault);
  return (
    <span className="symptom-visual" aria-hidden="true" dir="ltr">
      <Image
        unoptimized
        width={1092}
        height={700}
        src={renderPath(code, frame?.pose ?? "front")}
        style={frame?.style}
        alt=""
      />
      <FaultDetail fault={fault} />
    </span>
  );
}
