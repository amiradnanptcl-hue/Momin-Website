import { modelFacts, views } from "./catalog";
import chapters from "./chapters.json";
import locators from "./plates.json";
import maps from "./maps.json";
import { device, support, type Device } from "./device";
import type { Picture } from "./paths";

export type Copy = [string, string];
export type Figure = {
  image: string;
  title: Copy;
  source: string;
  mode: "photo" | "model" | "part" | "map" | "example" | "video";
  parts?: string[];
  video?: string;
};
const illustrations: Record<string, [number, string, string]> = {
  usbc: [108805, "USB-C Cable", "یو ایس بی سی کیبل"],
  power: [108805, "Cable & Adapter", "کیبل اور چارجر"],
  lightning: [108805, "Lightning Port", "لائٹننگ پورٹ"],
  "wet-c": [102643, "USB-C Alert", "یو ایس بی سی وارننگ"],
  "wet-l": [102643, "Liquid Alert", "نمی کی وارننگ"],
  heat: [118431, "Temperature Alert", "درجۂ حرارت"],
  battery: [120745, "Battery Usage", "بیٹری کا استعمال"],
  health: [101575, "Battery Health", "بیٹری کی حالت"],
  face: [118243, "Face ID Settings", "فیس آئی ڈی"],
  wifi: [111786, "Wi-Fi Settings", "وائی فائی"],
  signal: [120000, "SOS Indicator", "سگنل کی حالت"],
  sim: [120000, "Mobile Data", "موبائل ڈیٹا"],
  silent: [118432, "Silent Switch", "سائلنٹ سوئچ"],
  qi: [108377, "Qi Alignment", "وائرلیس پیڈ"],
  limit: [108055, "Charge Limit", "چارجنگ کی حد"],
  opt: [108055, "Charging Schedule", "چارجنگ شیڈول"],
  hold: [104949, "Charging On Hold", "چارجنگ رکی ہے"],
  action: [105103, "Side Controls", "سائیڈ بٹن"],
  notch: [105103, "Side Buttons", "سائیڈ بٹن"],
  home: [105103, "Home Button", "ہوم بٹن"],
  duo: [105103, "Button Positions", "بٹنوں کی جگہ"],
  slider: [118259, "Power Off", "فون بند کریں"],
  sliderhome: [118259, "Power Off", "فون بند کریں"],
  slidertop: [118259, "Side Button", "سائیڈ بٹن"],
  oldbuttons: [118259, "Top Button", "اوپر والا بٹن"],
  force: [116940, "Restart Sequence", "بٹنوں کی ترتیب"],
};
const subjects: Partial<Record<Picture, string[]>> = {
  battery: ["Battery", "Battery 1", "Battery 2"],
  heat: ["Battery", "Battery 1", "Battery 2"],
  limit: ["Battery", "Battery 1", "Battery 2"],
  power: ["Battery", "Display", "Battery 1", "Battery 2"],
  loop: ["Battery", "Battery 1"],
  charge: ["USB-C Connector", "Battery", "Battery 1"],
  alert: ["USB-C Connector"],
  wireless: ["Back Glass", "Battery", "Battery 1"],
  water: ["USB-C Connector"],
  screen: ["Display", "Outer Display", "Inner Display"],
  glass: ["Display", "Outer Display", "Back Glass", "Inner Display"],
  display: ["Display", "Outer Display", "Inner Display"],
  face: ["TrueDepth Camera", "Front Camera"],
  sensor: ["TrueDepth Camera", "Front Camera", "Display"],
  camera: ["Camera", "Front Camera", "TrueDepth Camera", "Outer Front Camera"],
  flash: ["Camera"],
  mic: ["Main Microphone", "Auxiliary Microphone"],
  speaker: ["Bottom Speaker", "Top Speaker", "Speaker"],
  haptic: ["Taptic Engine"],
  buttons: ["Volume Buttons", "Touch ID/Camera Control Buttons"],
  touch: ["Touch ID/Camera Control Buttons"],
  pencil: ["Inner Display", "Outer Display"],
  hinge: ["Enclosure"],
};
const mapTitles: Record<string, Copy> = {
  inside: ["Internal View", "اندرونی خاکہ"],
  insideBack: ["Rear Internals", "پچھلے پرزے"],
  layers: ["Exploded View", "پرزوں کا خاکہ"],
  layersBack: ["Rear Assembly", "پچھلی اسمبلی"],
  layersInner: ["Inner Display", "اندرونی اسکرین"],
};
const photoTitle: Record<string, Copy> = {
  cover: ["Cover Display", "بیرونی اسکرین"],
  rear: ["Back", "پچھلا حصہ"],
  hinge: ["Hinge", "قبضہ"],
  open: ["Inner Screen", "اندرونی اسکرین"],
  detail: ["Camera Detail", "کیمرے کا کلوز اپ"],
  angle: ["Side Profile", "پہلو سے منظر"],
  edge: ["Back & Side", "پیچھے اور پہلو سے"],
  finish: ["Front & Back", "سامنے اور پیچھے سے"],
};
export const defaultPhone = device("iPhone 16 Pro");
export const sourceFor = (id: number | string) => support + id;
function example(key: string): Figure {
  const [id, en, ur] = illustrations[key];
  return {
    image: "ref-" + key,
    title: [en, ur],
    mode: "example",
    source: sourceFor(id),
  };
}
function sequence(n: number): Figure {
  return {
    image: "ref-poster" + n,
    video: "/checkup/restart-" + n + ".mp4",
    mode: "video",
    title: ["Force Restart", "بٹنوں سے ری اسٹارٹ"],
    source: sourceFor(116940),
  };
}
function reference(d: Device, pic: Picture, id?: Picture): Figure | undefined {
  const usb = d.port === "USB-C";
  switch (pic) {
    case "restart":
      if (d.duo)
        return {
          ...example("force"),
          source: sourceFor("guide/iphone/iph8903c3ee6/ios"),
        };
      if (d.seven) return sequence(1);
      if (d.chord)
        return {
          ...example(d.top ? "oldbuttons" : "home"),
          title: d.top
            ? ["Home + Top Buttons", "ہوم اور اوپر والا بٹن"]
            : ["Home + Side Buttons", "ہوم اور سائیڈ بٹن"],
        };
      return sequence(0);
    case "buttons":
      return example(
        d.duo
          ? "duo"
          : d.top
            ? "oldbuttons"
            : d.home
              ? "home"
              : d.year >= 2024 && !d.name.endsWith("e")
                ? "action"
                : "notch",
      );
    case "loop":
      return example(
        d.duo
          ? "slider"
          : d.top
            ? "oldbuttons"
            : d.home
              ? "slidertop"
              : "sliderhome",
      );
    case "speaker":
      return d.action ? undefined : example("silent");
    case "face":
    case "wifi":
    case "battery":
    case "health":
      return example(pic);
    case "flight":
      return example("signal");
    case "signal":
    case "sim":
      return example("sim");
    case "heat":
      return example(id === "limit" ? "hold" : "heat");
    case "light":
      return example("heat");
    case "limit":
      return example(usb ? "limit" : "opt");
    case "wireless":
      return example("qi");
    case "adapter":
    case "hour":
    case "wait":
    case "remove":
      return d.port === "30-pin" ? undefined : example(usb ? "usbc" : "power");
    case "charge":
      return d.port === "Lightning" ? example("lightning") : undefined;
    case "water":
      return d.year >= 2018 ? example(usb ? "wet-c" : "wet-l") : undefined;
    case "touch":
      return example(d.duo ? "duo" : "home");
    case "guide":
    case "hazard":
    case "solved":
      return undefined;
  }
}
export function partPlate(id: number, heading: Copy): Figure | undefined {
  return locators.includes(id)
    ? {
        image: "loc-" + id,
        mode: "part",
        title: heading,
        source: sourceFor(id),
      }
    : undefined;
}
export function guideFigures(
  d: Device,
  pic: Picture | undefined,
  id: Picture | undefined,
  partName: (name: string, l: number) => string,
) {
  const ref = d.entry ? d : defaultPhone;
  const code = ref.entry!.docs[0];
  const doc = ref.entry!.manual;
  const library: Record<string, number> = doc
    ? chapters[String(doc) as keyof typeof chapters]
    : {};
  const photos: Figure[] = [];
  const product: Figure = {
    mode: "model",
    image: "pair-" + code,
    source: sourceFor("docs/iphone/" + code),
    title: ["Exterior", "بیرونی شکل"],
  };
  const more = views[code] ?? (modelFacts(ref.name) ? ["finish"] : []);
  const studio: Figure[] = more.map((view) => ({
    image: view + "-" + code,
    title: photoTitle[view],
    source: ref.duo
      ? "https://www.apple.com/iphone-duo/"
      : view === "finish"
        ? "https://www.apple.com/iphone/compare/"
        : product.source,
    mode: "photo",
  }));
  const sheets = maps[String(code) as keyof typeof maps] ?? [];
  const inside: Figure[] = sheets.map((group) => ({
    image: group.key + "-" + code,
    parts: group.parts,
    title: mapTitles[group.key],
    mode: "map",
    source: sourceFor(library["Internal View"]),
  }));
  const overview = ref.duo
    ? [...studio, product, ...inside]
    : [product, ...inside, ...studio];
  if (!pic || pic === "guide" || pic === "hazard") return overview;
  const action = reference(ref, pic, id);
  if (action) photos.push(action);
  const relevant = (id && subjects[id]) || [];
  for (const name of relevant) {
    const page = library[name];
    if (!page) continue;
    const part = partPlate(page, [name, partName(name, 1)]);
    if (part) photos.push(part);
  }
  if (
    pic === "charge" &&
    ref.port === "USB-C" &&
    !library["USB-C Connector"] &&
    inside.length
  )
    photos.unshift(inside[0]);
  if (pic === "charge" && ref.port === "USB-C") photos.push(example("usbc"));
  if (
    !photos.length &&
    (!d.entry ||
      pic === "solved" ||
      pic === "compare" ||
      pic === "settings" ||
      pic === "lens")
  )
    photos.push(product);
  // A diagram must come from the selected model's manual. Legacy devices
  // keep their exterior photograph and any relevant Apple article example.
  const remaining = ref.duo ? overview : [...inside, product, ...studio];
  return [
    ...new Map([...photos, ...remaining].map((p) => [p.image, p])).values(),
  ];
}
