import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { PagesToolbar } from "@/components/admin/pages-toolbar";
import { AdminHeader, Card, Nothing } from "@/components/admin/ui";
import { parseSections } from "@/lib/format";
import { listAdminPages, listParams } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Pages" };

export default async function AdminPagesPage({ searchParams }: PageProps<"/admin/pages">) {
  const { q } = await listParams(searchParams);
  const { rows, total } = await listAdminPages(q);

  return (
    <>
      <AdminHeader
        title="Pages"
        intro={`${total} ${total === 1 ? "page" : "pages"} · About, shipping, privacy and terms.`}
      >
        {q && (
          <Link
            href="/admin/pages"
            className="inline-flex h-10 w-full items-center justify-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:w-auto sm:text-sm"
          >
            Reset search
          </Link>
        )}
      </AdminHeader>

      <PagesToolbar q={q} />

      {rows.length ? (
        <AdminStagger className="grid gap-3.5 md:grid-cols-2">
          {rows.map((p) => {
            const sections = parseSections(p.body).length;
            return (
              <AdminStaggerItem key={p.id}>
                <Card className="flex h-full flex-col justify-between transition hover:border-leaf/40">
                  <div>
                    <div className="flex items-start gap-3.5">
                      {p.image ? (
                        <Image
                          src={p.image.url}
                          alt=""
                          width={112}
                          height={112}
                          sizes="56px"
                          className="size-14 shrink-0 rounded-xl border border-pine/10 bg-mist object-cover"
                        />
                      ) : (
                        <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-mint text-leaf">
                          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M7 4h7l4 4v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm7 0v4h4M9 12h6M9 16h4" />
                          </svg>
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 className="truncate text-base font-bold text-pine-deep sm:text-lg">{p.title}</h2>
                          <span className="rounded-full bg-mist px-2.5 py-0.5 font-mono text-[11px] font-semibold text-pine">
                            /{p.slug}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-pine/75 sm:text-sm">
                          {p.intro || "No introduction text set."}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-pine/8 pt-3">
                    <span className="text-xs font-medium text-pine/65">
                      {sections} {sections === 1 ? "section" : "sections"}
                    </span>
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/${p.slug}`}
                        className="inline-flex h-8 items-center rounded-full border border-pine/15 bg-mist/60 px-3 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint"
                      >
                        View ↗
                      </Link>
                      <Link
                        href={`/admin/pages/${p.id}`}
                        className="inline-flex h-8 items-center rounded-full bg-pine px-3.5 text-xs font-semibold text-white transition hover:bg-pine-deep"
                      >
                        Edit →
                      </Link>
                    </div>
                  </div>
                </Card>
              </AdminStaggerItem>
            );
          })}
        </AdminStagger>
      ) : (
        <Nothing>No pages match “{q}”.</Nothing>
      )}
    </>
  );
}
