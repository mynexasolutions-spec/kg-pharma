"use client";

import Image from "next/image";
import { useId, useState, useSyncExternalStore, useTransition } from "react";
import { uploadImage } from "@/lib/actions/admin";
import type { Field, Value, Values } from "@/lib/admin-resources";
import { TIME_ZONE } from "@/lib/format";
import type { StoredImage } from "@/lib/types";
import { button } from "@/lib/ui";

const input = "field mt-1.5 block h-11 w-full rounded-xl border border-pine/40 bg-white px-3.5 text-base font-normal";
const area = "field mt-1.5 block w-full rounded-xl border border-pine/40 bg-white p-3.5 text-base font-normal leading-relaxed";

function Pictures({ field, value }: { field: Extract<Field, { type: "image" } | { type: "images" }>; value: Value }) {
  const many = field.type === "images";
  const [images, setImages] = useState<StoredImage[]>(() => (many ? ((value as StoredImage[] | null) ?? []) : value ? [value as StoredImage] : []));
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const id = useId();
  // A file chosen before the page is ready would be lost, so wait for it.
  const ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const max = many ? field.max : 1;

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
      <p id={id} className="text-sm font-semibold">{field.label}</p>
      <input type="hidden" name={field.name} value={JSON.stringify(many ? images : (images[0] ?? null))} />
      <ul className="mt-2 flex flex-wrap gap-3">
        {images.map((image, i) => (
          <li key={image.url} className="w-28 text-center text-sm">
            <Image src={image.url} alt={`${field.label} ${i + 1}`} width={224} height={224} sizes="112px" className="size-28 rounded-xl border border-pine/15 bg-mist object-contain" />
            <button type="button" onClick={() => setImages((now) => now.filter((_, n) => n !== i))} className="mt-1 underline underline-offset-4">Remove</button>
            {many && i > 0 && <button type="button" onClick={() => first(i)} className="ml-2 underline underline-offset-4">First</button>}
          </li>
        ))}
        {(!many || images.length < max) && (
          <li>
            <label className={`grid size-28 cursor-pointer place-items-center rounded-xl border border-dashed border-pine/50 bg-white p-2 text-center text-sm font-semibold hover:bg-mint has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${pending ? "pointer-events-none opacity-60" : ""}`}>
              {pending ? "Uploading…" : images.length && !many ? "Replace" : "Upload"}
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
      <p className="mt-1.5 text-sm">{field.hint ? `${field.hint}. ` : ""}JPG, PNG, WebP or AVIF, up to 4 MB.</p>
      <p aria-live="polite" className="text-sm font-medium text-[#8c1d13]">{error}</p>
    </div>
  );
}

function Control({ field, value, categories }: { field: Field; value: Value | undefined; categories: { id: string; name: string }[] }) {
  if (field.type === "image" || field.type === "images") return <Pictures field={field} value={value ?? null} />;
  if (field.type === "boolean")
    return (
      <label className="flex items-start gap-3 pt-2 text-sm">
        <input type="checkbox" name={field.name} defaultChecked={value === true} className="mt-0.5 size-5 accent-pine" />
        <span><b className="block font-semibold">{field.label}</b>{field.hint}</span>
      </label>
    );
  if (field.type === "choices")
    return (
      <fieldset>
        <legend className="text-sm font-semibold">{field.label}</legend>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          {field.options.map((o) => <label key={o} className="flex items-center gap-2 text-sm"><input type="checkbox" name={field.name} value={o} defaultChecked={(value as string[] | undefined)?.includes(o)} className="size-5 accent-pine" />{o}</label>)}
        </div>
      </fieldset>
    );

  const shared = { name: field.name, required: field.required };
  const text = value === null || value === undefined ? "" : String(value);
  let control;
  if (field.type === "category")
    control = <select {...shared} defaultValue={text} className={input}><option value="" disabled>Choose…</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>;
  else if (field.type === "textarea") control = <textarea {...shared} maxLength={field.max} rows={field.max > 10_000 ? 20 : 4} defaultValue={text} className={area} />;
  else if (field.type === "lines") control = <textarea {...shared} rows={5} defaultValue={((value as string[] | undefined) ?? []).join("\n")} className={area} />;
  else if (field.type === "number") control = <input {...shared} type="number" min={field.min} max={field.max} step={1} defaultValue={text} className={input} />;
  else if (field.type === "money") control = <input {...shared} type="number" min={(field.min ?? 0) / 100} step="0.01" inputMode="decimal" defaultValue={text && (Number(text) / 100).toFixed(2)} className={input} />;
  else if (field.type === "date") control = <input {...shared} type="date" defaultValue={text && new Date(text).toLocaleDateString("en-CA", { timeZone: TIME_ZONE })} className={input} />;
  else control = <input {...shared} type="text" maxLength={field.max} defaultValue={text} autoCapitalize={field.type === "code" ? "characters" : undefined} className={input} />;
  return <label className="block text-sm font-semibold">{field.label}{!field.required && <span className="font-normal"> (optional)</span>}{control}{field.hint && <span className="mt-1 block font-normal">{field.hint}</span>}</label>;
}

export function Fields({ fields, values, categories = [] }: { fields: Field[]; values: Values; categories?: { id: string; name: string }[] }) {
  return <div className="grid gap-5 sm:grid-cols-2">{fields.map((f) => <div key={f.name} className={`min-w-0 ${f.wide ? "sm:col-span-2" : ""}`}><Control field={f} value={values[f.name]} categories={categories} /></div>)}</div>;
}

export const saveButton = `${button.primary} px-8`;
