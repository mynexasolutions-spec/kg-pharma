import type { Metadata } from "next";
import { Missing } from "@/components/missing";
import { StoreShell } from "@/components/store-shell";

export const metadata: Metadata = { title: "Page Not Found" };

export default function NotFound() {
  return <StoreShell><Missing /></StoreShell>;
}
