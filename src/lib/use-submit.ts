"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import type { Result } from "./types";

/** Runs a server action from a form without clearing what was typed if it fails. */
export function useSubmit(action: (form: FormData) => Promise<Result>, onDone?: (result: Result, form: HTMLFormElement) => void | Promise<void>) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<Result>({});
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setResult({});
    start(async () => {
      let next: Result;
      try {
        next = await action(data);
      } catch {
        next = { error: "Something went wrong. Check your connection and try again." };
      }
      setResult(next);
      if (next.error) return;
      await onDone?.(next, form);
      if (next.url) router.push(next.url);
    });
  };
  return { pending, result, onSubmit };
}
