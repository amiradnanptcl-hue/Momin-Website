import { useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  ChevronDown,
  Layers,
  BookMarked,
} from "lucide-react";
import { support, type Device } from "./device";
import chapters from "./chapters.json";
import type { Path } from "./paths";
import Image from "next/image";
import { partTitle } from "./chapterNames";
import { Lightbox } from "./Diagram";
import { partPlate, guideFigures } from "./artwork";
import { thumbnail } from "./ModelPicker";
import { Expand } from "lucide-react";

const variants: Record<number, string> = {
  134097: "iOS 8.4",
  134095: "iOS 7.1 / 8.4",
  134505: "8 GB",
  133779: "GSM / CDMA",
  134093: "8 GB",
  133477: "8 GB",
  133466: "CDMA · 8 GB",
  133177: "CDMA",
  132932: "8 GB",
  132740: "China mainland",
};
function Link({
  url,
  children,
}: {
  url: string | number;
  children: React.ReactNode;
}) {
  return (
    <a href={support + url} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
export function internalDiagram(manual: number) {
  return chapters[String(manual) as keyof typeof chapters]?.["Internal View"];
}
function Chapters({ d, manual, l }: { d: Device; manual: number; l: number }) {
  const [expanded, show] = useState(false);
  const list = chapters[String(manual) as keyof typeof chapters];
  const [page, change] = useState(0);
  const sections = Object.entries(list);
  const [chapter, id] = sections[page];
  const preview = partPlate(id, [chapter, partTitle(chapter, 1)]);
  const images = preview
    ? [preview]
    : page === 0
      ? guideFigures(d, undefined, undefined, partTitle).filter(
          (f) => f.mode === "map",
        )
      : [];

  return (
    <>
      <Link url={manual}>
        <BookMarked size={18} />
        {l ? "مرمت کا مینوئل" : "Repair manual"}
      </Link>
      <Link url={list["Internal View"]}>
        <Layers size={18} />
        {l ? "اندرونی خاکہ" : "Internal diagram"}
      </Link>
      <div className="chapter-browser">
        <p>
          {l
            ? "تربیت یافتہ ماہرین کے لیے۔ کسی بھی مرمت سے پہلے مینوئل میں حفاظتی ہدایات پڑھیں۔"
            : "For trained repairers. Read the manual’s safety instructions before any procedure."}
        </p>
        <div className="check-choose">
          <select
            aria-label={l ? "مینوئل کا باب" : "Manual chapter"}
            value={page}
            onChange={(e) => change(+e.currentTarget.value)}
          >
            {sections.map(([k], i) => (
              <option key={k} value={i}>
                {partTitle(k, l)}
              </option>
            ))}
          </select>
          <ChevronDown size={18} />
        </div>
        {images[0] && (
          <button
            className="chapter-view"
            onClick={() => show(true)}
            aria-haspopup="dialog"
          >
            <Image
              alt=""
              src={thumbnail(images[0].image)}
              width={50}
              height={44}
              unoptimized
            />
            {l ? "تصویر دیکھیں" : "View figure"}
            <Expand size={15} />
          </button>
        )}
        {expanded && images.length > 0 && (
          <Lightbox
            figures={images}
            model={d.name}
            isExample={false}
            start={0}
            l={l}
            close={() => show(false)}
          />
        )}
        <Link url={sections[page][1]}>{l ? "باب کھولیں" : "Open chapter"}</Link>
      </div>
    </>
  );
}
export function References({
  d,
  l,
  path,
  hazard,
}: {
  d: Device;
  l: number;
  path?: Path;
  hazard: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <details
      className="guide-ref"
      onToggle={(e) => setExpanded(e.currentTarget.open)}
    >
      <summary>
        <BookOpen size={19} />
        {l ? "ایپل کی ہدایات اور خاکے" : "Apple guides & diagrams"}
        <ChevronDown size={18} />
      </summary>
      {expanded && (
        <div className="ref-body">
          <p>
            {l
              ? "ایپل کے اصل صفحات انگریزی میں الگ ٹیب میں کھلیں گے۔"
              : "Original Apple Support pages open in English in a new tab."}
          </p>
          <div className="ref-list">
            {hazard ? (
              <Link url={100299}>
                {l ? "بیٹری کی حفاظت" : "Battery safety"}
              </Link>
            ) : path ? (
              <Link url={path.source}>{path.name[l]}</Link>
            ) : null}
            {d.entry ? (
              d.entry.docs.map((id, i) => (
                <Link key={id} url={"docs/iphone/" + id}>
                  <bdi dir="ltr">
                    {d.name}
                    {i ? " · " + variants[id] : ""}
                  </bdi>
                  {i ? null : l ? "دستاویزات" : "Documents"}
                </Link>
              ))
            ) : (
              <Link url="docs/iphone">
                {l ? "تمام ماڈلز" : "All iPhone models"}
              </Link>
            )}
            {d.entry?.manual ? (
              <Chapters d={d} key={d.name} manual={d.entry.manual} l={l} />
            ) : (
              <p>
                {d.name
                  ? l
                    ? "ایپل نے اس ماڈل کے لیے الگ مرمت کا مینوئل درج نہیں کیا۔"
                    : "Apple doesn’t list a separate repair manual for this model."
                  : l
                    ? "اپنے فون کی دستیاب دستاویزات دیکھنے کے لیے اوپر سے ماڈل منتخب کریں۔"
                    : "Choose your model above to see its available documents and repair diagrams."}
              </p>
            )}
          </div>
        </div>
      )}
    </details>
  );
}
