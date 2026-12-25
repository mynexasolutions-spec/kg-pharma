import type { Result } from "@/lib/types";

export function FormMessage({ result, className = "" }: { result: Result; className?: string }) {
  return (
    <div aria-live="polite" className={`empty:absolute ${result.error || result.message ? className : ""}`}>
      {result.error && <p className="rounded-xl bg-[#fdecea] px-4 py-3 text-sm font-medium text-[#8c1d13]">{result.error}</p>}
      {result.message && <p className="rounded-xl bg-mint px-4 py-3 text-sm font-medium">{result.message}</p>}
    </div>
  );
}
