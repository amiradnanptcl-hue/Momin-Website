import { useId } from "react";
import {
  Camera,
  Mic,
  Settings,
  Wifi,
  Bluetooth,
  Plane,
  BatteryMedium,
  Flashlight,
  Vibrate,
  Sun,
  ScanFace,
  Volume2,
  RefreshCw,
  Fingerprint,
  Hand,
  Zap,
  Signal,
  Gauge,
  MousePointerClick,
  Touchpad,
  Smartphone,
  SwitchCamera,
  MonitorSmartphone,
  CircleOff,
  Power,
  ArrowDown,
} from "lucide-react";
import type { Device } from "./device";
import type { Picture } from "./paths";
import type { Points } from "./rig";

// A lift-off animation, never an insertion demonstration. Geometry and
// electrical contacts differ between the original dock, Lightning and USB-C.
function Cable({ port }: { port: Device["port"] }) {
  const id = useId();
  const usb = port === "USB-C",
    dock = port === "30-pin";
  return (
    <svg viewBox="0 0 116 160" className="cable" aria-hidden="true">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#777983" />
          <stop offset=".16" stopColor="#ebeaeb" />
          <stop offset=".35" stopColor="#fff" />
          <stop offset=".8" stopColor="#c9c8c4" />
          <stop offset="1" stopColor="#66656a" />
        </linearGradient>
        <linearGradient id={id + "metal"}>
          <stop stopColor="#67646a" />
          <stop offset=".23" stopColor="#d3d0c8" />
          <stop offset=".48" stopColor="#8d8986" />
          <stop offset=".75" stopColor="#f6eae2" />
          <stop offset="1" stopColor="#7e7c77" />
        </linearGradient>
      </defs>
      <rect x="50" y="87" width="16" height="80" fill={"url(#" + id + ")"} />
      <rect
        x="45"
        y="78"
        width="26"
        height="35"
        rx="2"
        fill={"url(#" + id + ")"}
      />
      <rect
        x={dock ? 14 : usb ? 36 : 41}
        y="3"
        width={dock ? 88 : usb ? 44 : 34}
        height="40"
        rx="4"
        fill={"url(#" + id + "metal)"}
      />
      {dock ? (
        <rect x="17" y="5" height="6" width="82" rx="1" fill="#26262b" />
      ) : usb ? (
        <path stroke="#ffffff70" strokeWidth="2" d="M37 7H79 M37 29H79" />
      ) : (
        <>
          <rect x="44" y="8" width="28" height="21" rx="3" fill="#e6e4e2" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x={45 + i * 3.5}
              y="10"
              width="2"
              height="16"
              rx="1"
              fill="#ae8137"
            />
          ))}
        </>
      )}
      <rect
        x={dock ? 6 : 27}
        y="37"
        height="54"
        width={dock ? 104 : 62}
        rx="6"
        fill={"url(#" + id + ")"}
      />
    </svg>
  );
}
const cues = {
  settings: [Settings, "Settings", "سیٹنگز"],
  wifi: [Wifi, "Wi-Fi", "وائی فائی"],
  bluetooth: [Bluetooth, "Bluetooth", "بلیوٹوتھ"],
  flight: [Plane, "Airplane mode", "فلائٹ موڈ"],
  signal: [Signal, "Coverage", "سگنل"],
  sim: [Smartphone, "Mobile line", "موبائل لائن"],
  light: [Sun, "Brightness", "روشنی"],
  haptic: [Vibrate, "Haptics", "وائبریشن"],
  battery: [BatteryMedium, "Battery usage", "بیٹری کا استعمال"],
  health: [Gauge, "Battery health", "بیٹری کی حالت"],
  limit: [BatteryMedium, "Charge limit", "چارجنگ کی حد"],
  camera: [SwitchCamera, "Camera", "کیمرہ"],
  display: [MonitorSmartphone, "Display", "اسکرین"],
  loop: [Power, "Restart", "ری اسٹارٹ"],
  screen: [Hand, "Test touch", "ٹچ چیک کریں"],
  flash: [Flashlight, "Flashlight", "ٹارچ"],
  record: [Mic, "Voice Memos", "وائس میموز"],
  mic: [Mic, "Microphone", "مائیک"],
  speaker: [Volume2, "Ringtone", "رنگ ٹون"],
  listen: [Volume2, "Call audio", "کال کی آواز"],
  face: [ScanFace, "Face ID", "فیس آئی ڈی"],
  touch: [Fingerprint, "Touch ID", "ٹچ آئی ڈی"],
  sensor: [CircleOff, "Clear the area", "رکاوٹ ہٹائیں"],
  lens: [Camera, "Lens", "لینس"],
  wireless: [Zap, "Centre on pad", "پیڈ کا وسط"],
  buttons: [MousePointerClick, "Button edge", "بٹن کا کنارہ"],
  pencil: [Touchpad, "Apple Pencil", "ایپل پینسل"],
  compare: [RefreshCw, "Compare", "موازنہ کریں"],
} as const;
export function cueFor(pic: Picture) {
  return cues[pic as keyof typeof cues];
}
export function ActionOverlay({
  pic,
  issue,
  d,
  points,
}: {
  pic: Picture;
  issue?: Picture;
  d: Device;
  points: Points;
}) {
  const port = points.port;
  if (port && ["remove", "water", "charge"].includes(pic))
    return (
      <div
        className="disconnect"
        aria-hidden="true"
        style={{ left: port[0] + "%", top: port[1] + "%" }}
      >
        <Cable port={d.port} />
        <ArrowDown strokeWidth={2.2} />
      </div>
    );
  if (pic === "dry" && port)
    return (
      <div
        className="airflow"
        style={{ left: port[0] + "%", top: port[1] + "%" }}
        aria-hidden="true"
      >
        <i />
        <i />
        <i />
      </div>
    );
  if (pic === "wireless" || (issue === "wireless" && pic === "adapter"))
    return (
      <div className="puck" aria-hidden="true">
        <Zap size={22} fill="currentColor" />
      </div>
    );
  if (pic === "screen")
    return (
      <div className="touch-scan" aria-hidden="true">
        <span />
      </div>
    );
  if ((pic === "camera" && issue === "camera") || pic === "lens")
    return <span className="lens-reticle" aria-hidden="true" />;
  if (pic === "record" || pic === "listen" || pic === "mic")
    return (
      <div className="level-bars" aria-hidden="true">
        {[5, 8, 13, 10, 18, 12, 6, 13, 22, 16, 9, 11, 7, 4, 8, 6, 12, 8, 5].map(
          (h, i) => (
            <i
              key={i}
              style={{ height: h + "%", animationDelay: -i * 0.13 + "s" }}
            />
          ),
        )}
      </div>
    );
  return null;
}
