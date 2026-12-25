import Link from "next/link";
import { getCategories } from "@/lib/server/queries";

export async function CategoryNav({ current }: { current?: string }) {
  const categories = await getCategories();
  return (
    <nav aria-label="Categories" className="-mx-5 mt-7 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:-mx-12 sm:px-12">
      <ul className="flex gap-2">
        {[{ name: "All", slug: "" }, ...categories].map((c) => (
          <li key={c.slug}>
            <Link href={c.slug ? `/shop/${c.slug}` : "/shop"} aria-current={(current ?? "") === c.slug ? "page" : undefined} className="flex h-10 items-center whitespace-nowrap rounded-full border border-white/60 px-5 text-sm font-medium hover:bg-white/10 aria-[current=page]:border-mint aria-[current=page]:bg-mint aria-[current=page]:text-pine">{c.name}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
