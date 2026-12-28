import type { Metadata } from "next";
import Link from "next/link";
import { AdminFade, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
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
      <AdminHeader
        title="Product Reviews"
        intro="Written by signed-in customers who bought the product. Reviews remain hidden until published."
      >
        {samples > 0 && <ClearRatings count={samples} />}
      </AdminHeader>

      {samples > 0 && (
        <AdminFade delay={0.04} className="mb-4 flex items-center gap-3 rounded-2xl border border-amber/30 bg-cream p-4 text-sm text-pine-deep">
          <span className="size-2 shrink-0 rounded-full bg-amber" aria-hidden="true" />
          <p>{samples} products still show sample star ratings. Clear them before opening the store.</p>
        </AdminFade>
      )}

      {rows.length ? (
        <AdminStagger className="grid gap-3.5 xl:grid-cols-2">
          {rows.map((r) => (
            <AdminStaggerItem key={r.id}>
              <Card className={`h-full ${!r.approved ? "border-amber/35" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Stars filled={r.rating} className="size-4" />
                      <span className="sr-only">{r.rating} out of 5</span>
                      <b className="text-sm text-pine-deep">{r.name}</b>
                      <span className="text-xs text-pine/60">{formatDate(r.created_at)}</span>
                      {r.approved ? (
                        <span className="rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">Published</span>
                      ) : (
                        <span className="rounded-full bg-[#fff4de] px-2.5 py-0.5 text-xs font-semibold text-[#854d0e]">Waiting</span>
                      )}
                    </div>
                    <Link
                      href={`/product/${r.products.slug}`}
                      className="mt-1.5 inline-block text-xs font-semibold text-leaf underline-offset-4 hover:underline"
                    >
                      {r.products.name} ↗
                    </Link>
                  </div>
                  <ReviewActions id={r.id} approved={r.approved} />
                </div>
                <p className="mt-3 whitespace-pre-line break-words text-sm leading-relaxed text-pine/85">{r.body}</p>
              </Card>
            </AdminStaggerItem>
          ))}
        </AdminStagger>
      ) : (
        <Nothing>No product reviews yet.</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
