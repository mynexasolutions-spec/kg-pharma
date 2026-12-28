import type { Metadata } from "next";
import Link from "next/link";
import { MessagesToolbar, type MessageTab } from "@/components/admin/messages-toolbar";
import { AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { MessageActions } from "@/components/admin/row-actions";
import { AdminHeader, Card, Nothing, Pager } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { listMessages, listParams, messageCounts, PAGE_SIZE, type MessageFilter } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Messages" };

const allowedFilters: readonly MessageFilter[] = ["", "new", "done", "with_order"];

function messagesHref(filter: MessageFilter, q: string) {
  const sp = new URLSearchParams();
  if (filter) sp.set("filter", filter);
  if (q) sp.set("q", q);
  const qs = sp.toString();
  return qs ? `/admin/messages?${qs}` : "/admin/messages";
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "M";
}

function contactHref(contact: string) {
  const trimmed = contact.trim();
  if (trimmed.includes("@")) return `mailto:${trimmed}`;
  if (/\d{6,}/.test(trimmed)) return `tel:${trimmed.replace(/[^\d+]/g, "")}`;
  return null;
}

const summaryCards: { key: "all" | "new" | "done" | "with_order"; filter: MessageFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Messages", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "new", filter: "new", label: "New / Unread", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
  { key: "done", filter: "done", label: "Done", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "with_order", filter: "with_order", label: "With Order #", dot: "bg-[#0284c7]", tone: "bg-[#e0f2fe] text-[#075985]" },
];

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const raw = await searchParams;
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: MessageFilter = allowedFilters.includes(rawFilter as MessageFilter) ? (rawFilter as MessageFilter) : "";

  const { q, page } = await listParams(searchParams);
  const [{ rows, total }, counts] = await Promise.all([listMessages(page, q, filter), messageCounts()]);

  const tabs: MessageTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "new", label: "New", count: counts.new },
    { value: "done", label: "Done", count: counts.done },
    { value: "with_order", label: "With order", count: counts.with_order },
  ];

  return (
    <>
      <AdminHeader
        title="Messages"
        intro={`${total} ${total === 1 ? "message" : "messages"} matching · Sent from the contact page. Reply by phone or email, then mark as done.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/messages"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
      </AdminHeader>

      {/* Compact Summary Strip */}
      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const active = filter === card.filter && !q;
          return (
            <AdminStaggerItem key={card.key}>
              <AdminInteractiveCard>
                <Link
                  href={messagesHref(card.filter, q)}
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

      <MessagesToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <AdminStagger className="grid gap-3.5 xl:grid-cols-2">
          {rows.map((m) => {
            const href = contactHref(m.contact);
            return (
              <AdminStaggerItem key={m.id}>
                <Card
                  className={`flex h-full flex-col justify-between transition-all ${
                    m.handled ? "bg-white/85 opacity-80" : "border-l-4 border-l-amber"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span
                          className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-bold ${
                            m.handled ? "bg-mist text-pine/70" : "bg-cream text-[#854d0e]"
                          }`}
                        >
                          {initials(m.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <b className="truncate text-sm font-bold text-pine-deep sm:text-base">{m.name}</b>
                            {m.handled ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">
                                <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
                                Done
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4de] px-2.5 py-0.5 text-xs font-semibold text-[#854d0e]">
                                <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
                                New
                              </span>
                            )}
                            {m.order_number && (
                              <Link
                                href={`/admin/orders/${encodeURIComponent(m.order_number)}`}
                                className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-pine transition hover:bg-pine hover:text-white"
                              >
                                Order {m.order_number} ↗
                              </Link>
                            )}
                          </div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-pine/65">
                            {href ? (
                              <a
                                href={href}
                                className="inline-flex max-w-full items-center truncate rounded-full bg-mist px-2.5 py-0.5 font-semibold text-pine transition hover:bg-pine hover:text-white"
                              >
                                <span className="truncate">{m.contact}</span>
                              </a>
                            ) : (
                              <span className="break-words font-medium text-pine/80">{m.contact}</span>
                            )}
                            <span>·</span>
                            <span>{formatDateTime(m.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      <MessageActions id={m.id} handled={m.handled} />
                    </div>

                    <p className="mt-3 whitespace-pre-line break-words rounded-xl border border-pine/8 bg-mist/60 p-3.5 text-sm leading-relaxed text-pine/90">
                      {m.body}
                    </p>
                  </div>
                </Card>
              </AdminStaggerItem>
            );
          })}
        </AdminStagger>
      ) : (
        <Nothing>{q || filter ? "No messages match your current filter." : "No messages yet."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
