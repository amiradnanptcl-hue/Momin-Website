import { memo, startTransition, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import {
  Search,
  X,
  Check,
  ChevronDown,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import { useModalDialog } from "../Details";
import { urNumber } from "../content";
import { device, modelNames, support } from "./device";
import { defaultPhone } from "./artwork";
import numbers from "./numbers.json";

export const asset = (key: string) =>
  "/checkup/" +
  key +
  ".webp" +
  (key === "mini-301318"
    ? "?v=3"
    : key.startsWith("mini-")
      ? "?v=2"
      : key.startsWith("pair-")
        ? "?v=hd1"
        : "");
// Only the active figure needs the full-resolution asset.
export function thumbnail(key: string) {
  if (key.startsWith("mini-")) return asset(key);
  return asset(
    key.startsWith("pair-") ? key.replace("pair-", "mini-") : "thumb-" + key,
  );
}
const rows = modelNames.map((name) => {
  const entry = device(name).entry!;
  const id = entry.docs[0];
  const codes = numbers[String(id) as keyof typeof numbers];
  const aliases = name.includes("iPhone X")
    ? name.replace(" X", " 10")
    : name.includes("(original)")
      ? "iPhone 1"
      : "";
  return {
    name,
    id,
    codes,
    year: entry.year,
    names: [name, aliases].filter(Boolean).map((n) =>
      n
        .toLowerCase()
        .replace(/^iphone\s*/, "")
        .replace(/[()]/g, ""),
    ),
  };
});
function Thumbnail({ id }: { id: number }) {
  return (
    <Image
      alt=""
      unoptimized
      loading="lazy"
      width={256}
      height={256}
      src={asset("mini-" + id)}
    />
  );
}
const ModelRow = memo(function ModelRow({
  row,
  selected,
}: {
  row: (typeof rows)[number];
  selected: boolean;
}) {
  const { id, name, year, codes } = row;
  return (
    <button
      type="button"
      className="device-row"
      data-model={name}
      aria-pressed={selected}
    >
      <span className="device-image">
        <Thumbnail id={id} />
      </span>
      <span className="device-name">
        <bdi dir="ltr">{name}</bdi>
        <small dir="ltr">
          <b>{year}</b>
          {name === "iPhone X" && " · iPhone 10"} · {codes.join(" · ")}
        </small>
      </span>
      {selected ? <Check size={19} /> : <ChevronRight size={17} />}
    </button>
  );
});
function Picker({
  l,
  current,
  choose,
  close,
}: {
  l: number;
  current: string;
  choose: (name: string) => void;
  close: () => void;
}) {
  const dialog = useModalDialog();
  const [search, filter] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const query = search
    .toLowerCase()
    .replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)))
    .replace(/iphone\s*/g, "")
    .replace(/آئی\s*فون/g, "")
    .replace(/[()]/g, "")
    .trim()
    .replace(/\s+/g, " ");
  // Present the first screen before mounting rows farther below it. Filtering
  // and keyboard navigation always operate on the complete catalogue.
  const [limit, setLimit] = useState(10);
  useEffect(() => {
    if (query || limit >= rows.length) return;
    let afterPaint = 0;
    const frame = requestAnimationFrame(() => {
      afterPaint = requestAnimationFrame(() =>
        startTransition(() => setLimit((n) => n + 15)),
      );
    });
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(afterPaint);
    };
  }, [limit, query]);
  const terms = query.split(" ");
  const matches = rows
    .filter((row) =>
      terms.every(
        (term) =>
          row.names.some((n) =>
            n.split(" ").some((word) => word.startsWith(term)),
          ) ||
          (term.length >= 3 && String(row.year).startsWith(term)) ||
          (/^(a\d+|\d{3,4})$/.test(term) &&
            row.codes.some((c) =>
              c
                .toLowerCase()
                .startsWith(term.startsWith("a") ? term : "a" + term),
            )),
      ),
    )
    .sort(
      (a, b) =>
        Number(b.names.includes(query)) - Number(a.names.includes(query)),
    );
  const select = (v: string) => {
    close();
    startTransition(() => choose(v));
  };
  function reset() {
    filter("");
    field.current?.focus();
    list.current?.scrollTo(0, 0);
  }
  function focusRow(i: number) {
    if (i >= limit && i < matches.length && !query)
      flushSync(() => setLimit(rows.length));
    const items =
      list.current?.querySelectorAll<HTMLButtonElement>(".device-row");
    if (i < 0) field.current?.focus();
    else items?.[i]?.focus();
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="device-title"
      className="device-sheet"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="device-inner">
        <div className="device-head">
          <h3 id="device-title">
            {l ? "اپنا آئی فون چنیں" : "Choose your iPhone"}
          </h3>
          <button
            className="sheet-dismiss"
            onClick={close}
            aria-label={l ? "بند کریں" : "Close"}
          >
            <X size={20} />
          </button>
        </div>
        <div className="device-filter">
          <Search size={19} />
          <input
            ref={field}
            type="search"
            enterKeyHint="search"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            value={search}
            onChange={(e) => {
              filter(e.currentTarget.value);
              list.current?.scrollTo(0, 0);
            }}
            aria-label={
              l
                ? "ماڈل، سال یا ماڈل نمبر سے تلاش"
                : "Search by model, year or A-number"
            }
            placeholder={
              l ? "ماڈل، سال یا نمبر جیسے A1901" : "Model, year or A-number"
            }
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                focusRow(0);
              }
              if (e.key === "Enter" && matches.length) {
                e.preventDefault();
                select(matches[0].name);
              }
            }}
          />
          {search && (
            <button
              aria-label={l ? "تلاش مٹائیں" : "Clear search"}
              onClick={reset}
            >
              <X size={18} />
            </button>
          )}
        </div>
        <div className="device-meta">
          <span role="status">
            {l
              ? urNumber(matches.length) + " ماڈل"
              : matches.length + (matches.length === 1 ? " model" : " models")}
          </span>
          <a href={support + "108044"} target="_blank" rel="noreferrer">
            {l ? "ماڈل کیسے پہچانیں؟" : "Find my model number"}
            <ArrowUpRight size={15} />
          </a>
        </div>
        <div
          className="device-options"
          ref={list}
          onClick={(e) => {
            const name = (e.target as Element).closest<HTMLButtonElement>(
              ".device-row",
            )?.dataset.model;
            if (name) select(name);
          }}
          onKeyDown={(e) => {
            const row = (e.target as Element).closest<HTMLButtonElement>(
              ".device-row",
            );
            if (
              !row ||
              !["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)
            )
              return;
            e.preventDefault();
            const i = matches.findIndex(
              (item) => item.name === row.dataset.model,
            );
            focusRow(
              e.key === "Home"
                ? 0
                : e.key === "End"
                  ? matches.length - 1
                  : e.key === "ArrowUp"
                    ? i - 1
                    : i + 1,
            );
          }}
          aria-label={l ? "آئی فون ماڈل" : "iPhone models"}
          role="group"
        >
          {matches.slice(0, query ? matches.length : limit).map((row) => (
            <ModelRow key={row.id} row={row} selected={current === row.name} />
          ))}
          {!matches.length && (
            <div className="device-empty">
              {l
                ? "یہ ماڈل نہیں ملا۔ ماڈل کا نام یا نمبر دوبارہ دیکھیں۔"
                : "No match. Try the model name or the number beginning with A."}
              <button onClick={reset}>
                {l ? "سب دکھائیں" : "Show all models"}
              </button>
            </div>
          )}
        </div>
        {current && (
          <button className="device-clear" onClick={() => select("")}>
            {l ? "ماڈل منتخب کیے بغیر جاری رکھیں" : "Continue without a model"}
          </button>
        )}
      </div>
    </dialog>
  );
}
export function ModelPicker({
  l,
  value,
  onSelect,
}: {
  l: number;
  value: string;
  onSelect: (name: string) => void;
}) {
  const [open, show] = useState(false);
  const entry = device(value).entry;
  return (
    <>
      <button
        className="model-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => show(true)}
      >
        <Thumbnail id={entry?.docs[0] ?? defaultPhone.entry!.docs[0]} />
        <span>
          <small>{l ? "فون کا ماڈل" : "Device model"}</small>
          {value ? (
            <bdi dir="ltr">{value}</bdi>
          ) : l ? (
            "آئی فون منتخب کریں"
          ) : (
            "Choose your iPhone"
          )}
        </span>
        <ChevronDown size={19} />
      </button>
      {open && (
        <Picker
          l={l}
          current={value}
          close={() => show(false)}
          choose={onSelect}
        />
      )}
    </>
  );
}
