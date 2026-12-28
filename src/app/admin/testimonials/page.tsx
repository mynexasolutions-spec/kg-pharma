import type { Metadata } from "next";
import Link from "next/link";
import { AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { TestimonialsToolbar, type TestimonialTab } from "@/components/admin/testimonials-toolbar";
import { AdminHeader, Card, Nothing, Pager } from "@/components/admin/ui";
import { listAdminTestimonials, listParams, PAGE_SIZE, testimonialCounts, type TestimonialFilter } from "@/lib/server/admin";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "Home Page Reviews" };

const allowedFilters: readonly TestimonialFilter[] = ["", "active", "hidden"];

function testimonialsHref(filter: TestimonialFilter, q: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/testimonials?${qs}` : "/admin/testimonials";
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "R";
}

const summaryCards: { key: "all" | "active" | "hidden"; filter: TestimonialFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Reviews", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "active", filter: "active", label: "Visible on Home", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "hidden", filter: "hidden", label: "Hidden", dot: "bg-[#64748b]", tone: "bg-[#f1f5f9] text-[#475569]" },
];

export default async function AdminTestimonialsPage({ searchParams }: PageProps<"/admin/testimonials">) {
  const raw = await searchParams;
  const { q, page } = await listParams(searchParams);
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: TestimonialFilter = allowedFilters.includes(rawFilter as TestimonialFilter) ? (rawFilter as TestimonialFilter) : "";

  const [{ rows, total }, counts] = await Promise.all([listAdminTestimonials(q, filter, page), testimonialCounts()]);

  const tabs: TestimonialTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "active", label: "Visible", count: counts.active },
    { value: "hidden", label: "Hidden", count: counts.hidden },
  ];

  return (
    <>
      <AdminHeader
        title="Home Page Reviews"
        intro={`${total} ${total === 1 ? "review" : "reviews"} · Quotes in the green reviews section on the home page.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/testimonials"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
        <Link href="/admin/testimonials/new" className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add review
        </Link>
      </AdminHeader>

      {/* Compact Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {summaryCards.map((card, idx) => {
          const active = filter === card.filter && !q;
          return (
            <AdminStaggerItem key={card.key} className={idx === 0 ? "col-span-2 sm:col-span-1" : undefined}>
              <AdminInteractiveCard>
                <Link
                  href={testimonialsHref(card.filter, q)}
                  aria-current={active ? "true" : undefined}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                    active
                      ? "border-pine bg-pine text-white shadow-xs"
                      : "border-pine/10 bg-white text-pine-deep shadow-2xs hover:border-leaf/40 hover:bg-mint/40"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className={`grid size-4 shrink-0 place-items-center rounded-full ${active ? "bg-white/15" : card.tone}`} aria-hidden="true">
                      <span className={`size-1.5 rounded-full ${active ? "bg-[#2fd191]" : card.dot}`} />
                    </span>
                    <span className={`truncate font-semibold ${active ? "text-white" : "text-pine/80"}`}>{card.label}</span>
                  </span>
                  <b className="shrink-0 text-sm font-bold tabular-nums sm:text-base">{counts[card.key]}</b>
                </Link>
              </AdminInteractiveCard>
            </AdminStaggerItem>
          );
        })}
      </AdminStagger>

      <TestimonialsToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <AdminStagger className="grid gap-3.5 xl:grid-cols-2">
          {rows.map((r) => (
            <AdminStaggerItem key={r.id}>
              <Link href={`/admin/testimonials/${r.id}`} className="group block h-full">
                <Card
                  className={`flex h-full flex-col justify-between transition group-hover:border-leaf/40 ${
                    r.active ? "" : "opacity-80"
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-pine">
                          {initials(r.name)}
                        </span>
                        <div className="min-w-0">
                          <b className="block truncate text-sm font-bold text-pine-deep group-hover:underline sm:text-base">{r.name}</b>
                          <span className="block truncate text-xs text-pine/65">{r.detail || "Verified customer"}</span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold tabular-nums text-pine">#{r.position}</span>
                        {r.active ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">
                            <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
                            Visible
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#64748b]">
                            <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden="true" />
                            Hidden
                          </span>
                        )}
                      </div>
                    </div>

                    <blockquote className="mt-3 rounded-xl border border-pine/8 bg-mist/60 p-3.5 text-sm italic leading-relaxed text-pine/90">
                      “{r.quote}”
                    </blockquote>
                  </div>

                  <div className="mt-3 flex justify-end">
                    <span className="inline-flex items-center gap-1 rounded-full border border-pine/15 bg-white px-3 py-1 text-xs font-semibold text-pine shadow-2xs transition group-hover:border-pine group-hover:bg-pine group-hover:text-white">
                      Edit →
                    </span>
                  </div>
                </Card>
              </Link>
            </AdminStaggerItem>
          ))}
        </AdminStagger>
      ) : (
        <Nothing>{q || filter ? "No home page reviews match your current filter." : "Nothing here yet. Add your first review."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
