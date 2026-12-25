"use client";

import { button } from "@/lib/ui";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="mt-3">We could not load this page. Please try again in a moment.</p>
      <button type="button" onClick={reset} className={`${button.primary} mt-6`}>Try Again</button>
    </main>
  );
}
