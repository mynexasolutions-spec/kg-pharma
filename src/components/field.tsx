"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

export const fieldClass = "field mt-1.5 block h-12 w-full rounded-xl border border-pine/40 bg-white px-4 text-base font-normal";

export function Field({ label, hint, className = "", ...input }: { label: string; hint?: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block text-sm font-semibold ${className}`}>
      {label}{!input.required && <span className="font-normal"> (optional)</span>}
      <input {...input} className={fieldClass} />
      {hint && <span className="mt-1 block font-normal">{hint}</span>}
    </label>
  );
}

/** Password box with a button to check what was typed. */
export function PasswordField({ label, hint, aside, ...input }: { label: string; hint?: string; aside?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="text-sm">
      <div className="flex items-baseline justify-between gap-3"><label htmlFor={id} className="font-semibold">{label}</label>{aside}</div>
      <div className="relative">
        <input {...input} id={id} type={shown ? "text" : "password"} aria-describedby={hint ? `${id}-hint` : undefined} className={`${fieldClass} pr-18`} />
        <button type="button" aria-label={shown ? "Hide password" : "Show password"} onClick={() => setShown(!shown)} className="absolute inset-y-1 right-1 rounded-lg px-3.5 font-semibold hover:bg-mint">{shown ? "Hide" : "Show"}</button>
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1">{hint}</p>}
    </div>
  );
}

export const phoneProps = { type: "tel", autoComplete: "tel", inputMode: "tel", pattern: "[0-9+ \\-]{7,20}", title: "Enter a phone number using digits, spaces or +" } as const;
