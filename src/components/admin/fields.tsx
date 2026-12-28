"use client";

import Image from "next/image";
import { useId, useState, useSyncExternalStore, useTransition } from "react";
import { uploadImage } from "@/lib/actions/admin";
import type { Field, Value, Values } from "@/lib/admin-resources";
import { TIME_ZONE } from "@/lib/format";
import type { StoredImage } from "@/lib/types";
import { button } from "@/lib/ui";

const baseInput =
  "field mt-1 block w-full rounded-xl border border-pine/20 bg-white px-3 font-normal text-pine shadow-2xs transition focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none";
const baseArea =
  "field mt-1 block w-full rounded-xl border border-pine/20 bg-white p-3 font-normal leading-relaxed text-pine shadow-2xs transition focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none";

function Pictures({
  field,
  value,
  compact = false,
}: {
  field: Extract<Field, { type: "image" } | { type: "images" }>;
  value: Value;
  compact?: boolean;
}) {
  const many = field.type === "images";
  const [images, setImages] = useState<StoredImage[]>(() => (many ? ((value as StoredImage[] | null) ?? []) : value ? [value as StoredImage] : []));
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const id = useId();
  // A file chosen before the page is ready would be lost, so wait for it.
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const max = many ? field.max : 1;
  const tileSize = compact ? "size-20 sm:size-22" : "size-28";
  const itemWidth = compact ? "w-20 sm:w-22" : "w-28";

  const add = (files: File[]) =>
    start(async () => {
      setError("");
      for (const file of files.slice(0, many ? max - images.length : 1)) {
        if (file.size > 4 * 1024 * 1024) {
          setError(`${file.name} is over 4 MB. Please use a smaller picture.`);
          continue;
        }
        const form = new FormData();
        form.append("file", file);
        const result = await uploadImage(form).catch(() => ({ error: "The picture could not be uploaded. Please try again." }));
        if ("error" in result) setError(result.error);
        else setImages((now) => (many ? [...now, result.image] : [result.image]));
      }
    });
  const first = (i: number) => setImages((now) => [now[i], ...now.filter((_, n) => n !== i)]);

  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className="text-xs font-semibold text-pine-deep sm:text-sm">
        {field.label}
      </p>
      <input type="hidden" name={field.name} value={JSON.stringify(many ? images : (images[0] ?? null))} />
      <ul className="mt-2 flex flex-wrap gap-2.5">
        {images.map((image, i) => (
          <li key={image.url} className={`${itemWidth} text-center text-xs`}>
            <div className="relative overflow-hidden rounded-xl border border-pine/15 bg-mist">
              <Image src={image.url} alt={`${field.label} ${i + 1}`} width={224} height={224} sizes="112px" className={`${tileSize} object-contain p-1`} />
              {many && i === 0 && (
                <span className="absolute top-1 left-1 rounded-md bg-pine px-1.5 py-0.5 text-[10px] font-bold text-white">
                  Main
                </span>
              )}
            </div>
            <div className="mt-1 flex items-center justify-center gap-2 text-[11px]">
              <button type="button" onClick={() => setImages((now) => now.filter((_, n) => n !== i))} className="font-semibold text-[#8c1d13] underline-offset-4 hover:underline">
                Remove
              </button>
              {many && i > 0 && (
                <button type="button" onClick={() => first(i)} className="font-semibold text-pine underline-offset-4 hover:underline">
                  First
                </button>
              )}
            </div>
          </li>
        ))}
        {(!many || images.length < max) && (
          <li>
            <label
              className={`flex ${tileSize} cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-pine/35 bg-mist/60 p-2 text-center text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${
                pending ? "pointer-events-none animate-pulse opacity-60" : ""
              }`}
            >
              <svg viewBox="0 0 24 24" className="size-4.5 text-leaf" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 16V4m0 0-4 4m4-4 4 4M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              </svg>
              <span className="text-[11px]">{pending ? "Uploading…" : images.length && !many ? "Replace" : "Upload"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple={many}
                disabled={pending || !ready}
                className="sr-only"
                onChange={(e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = "";
                  if (files.length) add(files);
                }}
              />
            </label>
          </li>
        )}
      </ul>
      <p className="mt-1.5 text-[11px] text-pine/65">{field.hint ? `${field.hint}. ` : ""}JPG, PNG, WebP or AVIF, up to 4 MB.</p>
      {error && <p aria-live="polite" className="mt-1 text-xs font-semibold text-[#8c1d13]">{error}</p>}
    </div>
  );
}

export function FieldControl({
  field,
  value,
  categories = [],
  compact = false,
  rows,
}: {
  field: Field;
  value: Value | undefined;
  categories?: { id: string; name: string }[];
  compact?: boolean;
  rows?: number;
}) {
  if (field.type === "image" || field.type === "images") return <Pictures field={field} value={value ?? null} compact={compact} />;
  if (field.type === "boolean")
    return (
      <label
        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-pine/12 bg-mist/50 text-sm transition hover:border-pine/30 ${
          compact ? "px-3 py-2.5" : "px-3.5 py-3"
        }`}
      >
        <span className="min-w-0">
          <b className="block text-xs font-semibold text-pine-deep sm:text-sm">{field.label}</b>
          {field.hint && <span className="mt-0.5 block text-[11px] leading-snug text-pine/65">{field.hint}</span>}
        </span>
        <span className="relative inline-flex shrink-0 items-center">
          <input type="checkbox" name={field.name} defaultChecked={value === true} className="peer sr-only" />
          <span className="h-6 w-11 rounded-full bg-pine/25 transition-colors peer-checked:bg-leaf peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-leaf" />
          <span className="pointer-events-none absolute left-0.5 size-5 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5" />
        </span>
      </label>
    );
  if (field.type === "choices")
    return (
      <fieldset>
        <legend className="text-xs font-semibold text-pine-deep sm:text-sm">{field.label}</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {field.options.map((o) => (
            <label
              key={o}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pine/20 bg-white px-3 py-1 text-xs font-medium text-pine transition hover:bg-mint/60 has-checked:border-pine has-checked:bg-mint has-checked:font-semibold has-checked:text-pine-deep sm:text-sm"
            >
              <input type="checkbox" name={field.name} value={o} defaultChecked={(value as string[] | undefined)?.includes(o)} className="size-3.5 accent-pine" />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
    );

  const inputClass = `${baseInput} ${compact ? "h-10 text-sm" : "h-11 text-sm sm:text-base"}`;
  const areaClass = `${baseArea} ${compact ? "text-sm" : "text-sm sm:text-base"}`;
  const shared = { name: field.name, required: field.required };
  const text = value === null || value === undefined ? "" : String(value);
  let control;
  if (field.type === "category")
    control = (
      <select {...shared} defaultValue={text} className={inputClass}>
        <option value="" disabled>
          Choose…
        </option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
    );
  else if (field.type === "textarea")
    control = <textarea {...shared} maxLength={field.max} rows={rows ?? (field.max > 10_000 ? 18 : compact ? 3 : 4)} defaultValue={text} className={areaClass} />;
  else if (field.type === "lines")
    control = <textarea {...shared} rows={rows ?? (compact ? 4 : 5)} defaultValue={((value as string[] | undefined) ?? []).join("\n")} className={areaClass} />;
  else if (field.type === "number")
    control = <input {...shared} type="number" min={field.min} max={field.max} step={1} defaultValue={text} className={inputClass} />;
  else if (field.type === "money")
    control = (
      <input
        {...shared}
        type="number"
        min={(field.min ?? 0) / 100}
        step="0.01"
        inputMode="decimal"
        defaultValue={text && (Number(text) / 100).toFixed(2)}
        className={inputClass}
      />
    );
  else if (field.type === "date")
    control = <input {...shared} type="date" defaultValue={text && new Date(text).toLocaleDateString("en-CA", { timeZone: TIME_ZONE })} className={inputClass} />;
  else
    control = <input {...shared} type="text" maxLength={field.max} defaultValue={text} autoCapitalize={field.type === "code" ? "characters" : undefined} className={inputClass} />;
  return (
    <label className="block text-xs font-semibold text-pine-deep sm:text-sm">
      {field.label}
      {!field.required && <span className="font-normal text-pine/60"> (optional)</span>}
      {control}
      {field.hint && <span className="mt-1 block text-[11px] font-normal text-pine/65">{field.hint}</span>}
    </label>
  );
}

export function Fields({ fields, values, categories = [] }: { fields: Field[]; values: Values; categories?: { id: string; name: string }[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
      {fields.map((f) => (
        <div key={f.name} className={`min-w-0 ${f.wide ? "sm:col-span-2" : ""}`}>
          <FieldControl field={f} value={values[f.name]} categories={categories} />
        </div>
      ))}
    </div>
  );
}

export const saveButton = `${button.primary} h-11 px-7 shadow-xs`;
