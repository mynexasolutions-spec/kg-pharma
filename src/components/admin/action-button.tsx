"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { notify } from "@/lib/store";
import type { Result } from "@/lib/types";

/** A button that runs one server action, asks first if needed, and reports what happened. */
export function ActionButton({ action, confirm, className, onDone, children }: { action: () => Promise<Result>; confirm?: string; className?: string; onDone?: () => void; children: ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = () => {
    if (confirm && !window.confirm(confirm)) return;
    start(async () => {
      const result = await action().catch((): Result => ({ error: "That did not work. Check your connection and try again." }));
      if (result.error) window.alert(result.error);
      else {
        if (result.message) notify(result.message);
        onDone?.();
      }
      if (result.url) router.push(result.url);
    });
  };
  return (
    <motion.button
      type="button"
      disabled={pending}
      onClick={run}
      whileTap={pending ? undefined : { scale: 0.97 }}
      className={className}
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </motion.button>
  );
}
