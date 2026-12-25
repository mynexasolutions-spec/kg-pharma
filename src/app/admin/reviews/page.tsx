import type { Metadata } from "next";
import Link from "next/link";
import { ClearRatings, ReviewActions } from "@/components/admin/row-actions";
import { AdminHeader, Card, Nothing, Pager } from "@/components/admin/ui";
import { Stars } from "@/components/icons";
import { formatDate } from "@/lib/format";
import { countSampleRatings, listParams, listReviews, PAGE_SIZE } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Product Reviews" };

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/reviews">) {
  const { page } = await listParams(searchParams);
  const [{ rows, total }, samples] = await Promise.all([listReviews(page), countSampleRatings()]);
  return (
    <>
      <AdminHeader title="Product Reviews" intro="Written by signed-in customers who bought the product. Nothing shows in the store until you publish it.">{samples > 0 && <ClearRatings count={samples} />}</AdminHeader>
      {samples > 0 && <p className="mb-4 rounded-2xl bg-cream p-4 text-sm">{samples} products still show made-up star ratings from the sample data. Remove them before you open the store.</p>}
      {rows.length ? (
        <ul className="grid gap-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="flex flex-wrap items-center gap-2"><Stars filled={r.rating} className="size-4" /><span className="sr-only">{r.rating} out of 5</span><b>{r.name}</b><span className="text-sm">{formatDate(r.created_at)}</span>{!r.approved && <span className="rounded-full bg-[#fff1d6] px-2.5 py-1 text-xs font-semibold text-[#7a4600]">Waiting</span>}</p><Link href={`/product/${r.products.slug}`} className="text-sm underline underline-offset-4">{r.products.name}</Link></div>
                  <ReviewActions id={r.id} approved={r.approved} />
                </div>
                <p className="mt-3 max-w-[70ch] whitespace-pre-line break-words">{r.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      ) : <Nothing>No product reviews yet.</Nothing>}
      <Pager page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
