"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";

export const fieldClass =
  "field mt-1.5 block h-12 w-full rounded-xl border border-pine/25 bg-white px-4 text-base font-normal text-pine shadow-2xs transition placeholder:text-pine/40 focus:border-pine focus:ring-3 focus:ring-pine/10 focus:outline-none sm:h-[3.125rem] sm:text-[17px]";

export function Field({
  label,
  hint,
  icon,
  className = "",
  ...input
}: {
  label: string;
  hint?: string;
  icon?: ReactNode;
  className?: string;
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block text-[15px] font-semibold text-pine-deep sm:text-base ${className}`}>
      <span>
        {label}
        {!input.required && <span className="font-normal text-pine/60"> (optional)</span>}
      </span>
      <span className="relative mt-1.5 block">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-pine/50" aria-hidden="true">
            {icon}
          </span>
        )}
        <input {...input} className={`${fieldClass} mt-0 ${icon ? "pl-10.5" : ""}`} />
      </span>
      {hint && <span className="mt-1.5 block text-xs font-normal text-pine/65 sm:text-[13px]">{hint}</span>}
    </label>
  );
}

/** Password box with an eye icon button to check what was typed. */
export function PasswordField({
  label,
  hint,
  aside,
  icon,
  ...input
}: {
  label: string;
  hint?: string;
  aside?: ReactNode;
  icon?: ReactNode;
} & InputHTMLAttributes<HTMLInputElement>) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="text-[15px] sm:text-base">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="font-semibold text-pine-deep">
          {label}
        </label>
        {aside}
      </div>
      <div className="relative mt-1.5">
        {icon && (
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-pine/50" aria-hidden="true">
            {icon}
          </span>
        )}
        <input
          {...input}
          id={id}
          type={shown ? "text" : "password"}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${fieldClass} mt-0 pr-12 ${icon ? "pl-10.5" : ""}`}
        />
        <button
          type="button"
          aria-label={shown ? "Hide password" : "Show password"}
          onClick={() => setShown(!shown)}
          className="absolute inset-y-1.5 right-1.5 grid w-9 place-items-center rounded-lg text-pine/65 transition hover:bg-mint hover:text-pine"
        >
          {shown ? (
            <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.1A10.4 10.4 0 0 1 12 4.9c5.2 0 9.3 3.7 10.5 7.1a11 11 0 0 1-3.1 4.4M6.6 6.6A11.2 11.2 0 0 0 1.5 12c1.2 3.4 5.3 7.1 10.5 7.1 1.6 0 3.1-.3 4.5-.9" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="size-4.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1.5 12C2.7 8.6 6.8 4.9 12 4.9S21.3 8.6 22.5 12c-1.2 3.4-5.3 7.1-10.5 7.1S2.7 15.4 1.5 12Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-pine/65 sm:text-[13px]">
          {hint}
        </p>
      )}
    </div>
  );
}

export const phoneProps = { type: "tel", autoComplete: "tel", inputMode: "tel", pattern: "[0-9+ \\-]{7,20}", title: "Enter a phone number using digits, spaces or +" } as const;
