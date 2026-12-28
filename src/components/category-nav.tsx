import Link from "next/link";
import { getCategories } from "@/lib/server/queries";
import { CategoryPillItem, CategoryPillList } from "./motion";

export async function CategoryNav({ current }: { current?: string }) {
  const categories = await getCategories();
  return (
    <nav aria-label="Categories" className="-mx-4 mt-4 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:-mx-10 sm:mt-6 sm:px-10 lg:-mx-12 lg:px-12">
      <CategoryPillList className="flex gap-2">
        {[{ name: "All", slug: "" }, ...categories].map((c) => (
          <CategoryPillItem key={c.slug}>
            <Link
              href={c.slug ? `/shop/${c.slug}` : "/shop"}
              aria-current={(current ?? "") === c.slug ? "page" : undefined}
              className="flex h-9 items-center whitespace-nowrap rounded-full border border-white/50 bg-white/5 px-4 text-xs font-medium transition-colors hover:bg-white/15 aria-[current=page]:border-mint aria-[current=page]:bg-mint aria-[current=page]:font-semibold aria-[current=page]:text-pine aria-[current=page]:shadow-xs sm:h-10 sm:px-5 sm:text-sm"
            >
              {c.name}
            </Link>
          </CategoryPillItem>
        ))}
      </CategoryPillList>
    </nav>
  );
}
