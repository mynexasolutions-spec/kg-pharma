import type { Metadata } from "next";
import Link from "next/link";
import { FaqsToolbar, type FaqTab } from "@/components/admin/faqs-toolbar";
import { AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { AdminHeader, Card, Nothing, Pager } from "@/components/admin/ui";
import { faqCounts, faqTopics, listAdminFaqs, listParams, PAGE_SIZE, type FaqFilter } from "@/lib/server/admin";
import { button } from "@/lib/ui";

export const metadata: Metadata = { title: "FAQ" };

const allowedFilters: readonly FaqFilter[] = ["", "active", "hidden"];

function faqsHref(filter: FaqFilter, q: string, topic: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (topic) sp.set("topic", topic);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/faqs?${qs}` : "/admin/faqs";
}

export default async function AdminFaqsPage({ searchParams }: PageProps<"/admin/faqs">) {
  const raw = await searchParams;
  const { q, page } = await listParams(searchParams);
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: FaqFilter = allowedFilters.includes(rawFilter as FaqFilter) ? (rawFilter as FaqFilter) : "";
  const rawTopic = typeof raw.topic === "string" ? raw.topic : "";

  const [{ rows, total }, counts, topics] = await Promise.all([
    listAdminFaqs(q, filter, rawTopic, page),
    faqCounts(),
    faqTopics(),
  ]);

  const validTopic = topics.includes(rawTopic) ? rawTopic : "";

  const tabs: FaqTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "active", label: "Visible", count: counts.active },
    { value: "hidden", label: "Hidden", count: counts.hidden },
  ];

  const summaryCards: { key: "all" | "active" | "hidden" | "topics"; href: string; active: boolean; label: string; dot: string; tone: string }[] = [
    { key: "all", href: faqsHref("", q, validTopic), active: filter === "" && !validTopic && !q, label: "All Questions", dot: "bg-pine", tone: "bg-mist text-pine" },
    { key: "active", href: faqsHref("active", q, validTopic), active: filter === "active", label: "Visible on FAQ", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
    { key: "hidden", href: faqsHref("hidden", q, validTopic), active: filter === "hidden", label: "Hidden", dot: "bg-[#64748b]", tone: "bg-[#f1f5f9] text-[#475569]" },
    { key: "topics", href: "/faq", active: false, label: "Topics", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
  ];

  return (
    <>
      <AdminHeader
        title="FAQ"
        intro={`${total} ${total === 1 ? "question" : "questions"} matching · Questions with the same topic are grouped together.`}
      >
        {(q || filter || validTopic) && (
          <Link
            href="/admin/faqs"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
        <Link href="/admin/faqs/new" className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add question
        </Link>
      </AdminHeader>

      {/* Compact Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {summaryCards.map((card) => (
          <AdminStaggerItem key={card.key}>
            <AdminInteractiveCard>
              <Link
                href={card.href}
                aria-current={card.active ? "true" : undefined}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition sm:px-3.5 sm:py-2.5 sm:text-sm ${
                  card.active
                    ? "border-pine bg-pine text-white shadow-xs"
                    : "border-pine/10 bg-white text-pine-deep shadow-2xs hover:border-leaf/40 hover:bg-mint/40"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className={`grid size-4 shrink-0 place-items-center rounded-full ${card.active ? "bg-white/15" : card.tone}`} aria-hidden="true">
                    <span className={`size-1.5 rounded-full ${card.active ? "bg-[#2fd191]" : card.dot}`} />
                  </span>
                  <span className={`truncate font-semibold ${card.active ? "text-white" : "text-pine/80"}`}>{card.label}</span>
                </span>
                <b className="shrink-0 text-sm font-bold tabular-nums sm:text-base">{counts[card.key]}</b>
              </Link>
            </AdminInteractiveCard>
          </AdminStaggerItem>
        ))}
      </AdminStagger>

      <FaqsToolbar q={q} filter={filter} topic={validTopic} topics={topics} tabs={tabs} />

      {rows.length ? (
        <AdminStagger className="grid gap-3.5 xl:grid-cols-2">
          {rows.map((f) => (
            <AdminStaggerItem key={f.id}>
              <Link href={`/admin/faqs/${f.id}`} className="group block h-full">
                <Card className={`flex h-full flex-col justify-between transition group-hover:border-leaf/40 ${f.active ? "" : "opacity-80"}`}>
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-pine">
                        {f.topic}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-semibold tabular-nums text-pine">#{f.position}</span>
                        {f.active ? (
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

                    <h2 className="mt-2.5 text-sm font-bold leading-snug text-pine-deep group-hover:underline sm:text-base">
                      {f.question}
                    </h2>
                    <p className="mt-2 line-clamp-3 rounded-xl border border-pine/8 bg-mist/60 p-3 text-xs leading-relaxed text-pine/80 sm:text-sm">
                      {f.answer}
                    </p>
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
        <Nothing>{q || filter || validTopic ? "No FAQ questions match your current filter." : "Nothing here yet. Add your first question."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter, topic: validTopic }} />
    </>
  );
}
