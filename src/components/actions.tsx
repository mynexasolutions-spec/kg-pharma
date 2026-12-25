"use client";

import type { ReactNode } from "react";
import { claimOffer } from "@/lib/store";

/** Small client button so the section around it stays server-rendered. */
export function ClaimButton({ code, className, children }: { code: string; className?: string; children: ReactNode }) {
  return <button type="button" onClick={() => claimOffer(code)} className={className}>{children}</button>;
}
