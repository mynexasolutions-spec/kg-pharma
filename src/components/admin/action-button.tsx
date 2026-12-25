"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { notify } from "@/lib/store";
import type { Result } from "@/lib/types";

/** A button that runs one server action, asks first if needed, and reports what happened. */
export function ActionButton({ action, confirm, className, children }: { action: () => Promise<Result>; confirm?: string; className?: string; children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = () => {
    if (confirm && !window.confirm(confirm)) return;
    start(async () => {
      const result = await action().catch((): Result => ({ error: "That did not work. Check your connection and try again." }));
      if (result.error) window.alert(result.error);
      else if (result.message) notify(result.message);
      if (result.url) router.push(result.url);
    });
  };
  return <button type="button" disabled={pending} onClick={run} className={className}>{children}</button>;
}
