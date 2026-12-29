import type { Metadata } from "next";
import Link from "next/link";
import { AdminFade, AdminInteractiveCard, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { CourierPartnersManager, MyWorkRowControls, MyWorkStatusPill, QuickAddMyWork } from "@/components/admin/my-work-panel";
import { myWorkHref, MyWorkToolbar, type MyWorkTab } from "@/components/admin/my-work-toolbar";
import { AdminHeader, Nothing, Pager, Table } from "@/components/admin/ui";
import {
  listCourierPartners,
  listMyWorkRequests,
  listParams,
  myWorkCounts,
  PAGE_SIZE,
  type MyWorkFilter,
} from "@/lib/server/admin";
import { requireAdmin } from "@/lib/server/auth";
import { myWorkStatuses } from "@/lib/types";

export const metadata: Metadata = { title: "My Work" };

const allowedFilters: readonly MyWorkFilter[] = ["", ...myWorkStatuses];

const summaryCards: { key: "all" | "pending" | "approved" | "dispatched" | "rejected"; filter: MyWorkFilter; label: string; dot: string; tone: string }[] = [
  { key: "all", filter: "", label: "All Requests", dot: "bg-pine", tone: "bg-mist text-pine" },
  { key: "pending", filter: "pending", label: "Pending Approval", dot: "bg-amber", tone: "bg-[#fff4de] text-[#854d0e]" },
  { key: "approved", filter: "approved", label: "Approved", dot: "bg-leaf", tone: "bg-[#e3f9ec] text-pine" },
  { key: "dispatched", filter: "dispatched", label: "Dispatched", dot: "bg-[#0284c7]", tone: "bg-[#e0f2fe] text-[#075985]" },
];

export default async function AdminMyWorkPage({ searchParams }: PageProps<"/admin/my-work">) {
  await requireAdmin();
  const raw = await searchParams;
  const rawFilter = typeof raw.filter === "string" ? raw.filter : "";
  const filter: MyWorkFilter = allowedFilters.includes(rawFilter as MyWorkFilter) ? (rawFilter as MyWorkFilter) : "";

  const { q, page } = await listParams(searchParams);
  const [{ rows, total }, counts, partners] = await Promise.all([
    listMyWorkRequests(page, q, filter),
    myWorkCounts(),
    listCourierPartners(),
  ]);

  const tabs: MyWorkTab[] = [
    { value: "", label: "All", count: counts.all },
    { value: "pending", label: "Pending", count: counts.pending },
    { value: "approved", label: "Approved", count: counts.approved },
    { value: "dispatched", label: "Dispatched", count: counts.dispatched },
    { value: "rejected", label: "Rejected", count: counts.rejected },
  ];

  return (
    <>
      <AdminHeader
        title="My Work"
        intro={`${total} ${total === 1 ? "request" : "requests"} · Approve retail medicine requests and assign your courier partner.`}
      >
        {(q || filter) && (
          <Link
            href="/admin/my-work"
            className="inline-flex h-10 items-center rounded-full border border-pine/20 bg-white px-4 text-xs font-semibold text-pine transition hover:border-pine hover:bg-mint sm:text-sm"
          >
            Reset filters
          </Link>
        )}
      </AdminHeader>

      <AdminStagger className="mb-3 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const active = filter === card.filter && !q;
          return (
            <AdminStaggerItem key={card.key}>
              <AdminInteractiveCard>
                <Link
                  href={myWorkHref(card.filter, q)}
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

      <CourierPartnersManager partners={partners} />
      <QuickAddMyWork partners={partners} />
      <MyWorkToolbar q={q} filter={filter} tabs={tabs} />

      {rows.length ? (
        <>
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label="My Work requests" head={["Person & Mobile", "Address & Medicine", "Status", "Courier Partner & Approval"]}>
              {rows.map((r) => (
                <tr key={r.id} className="align-top transition-colors hover:bg-mint/40">
                  <td>
                    <b className="block text-sm text-pine-deep">{r.name}</b>
                    <a
                      href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}
                      className="mt-0.5 inline-block text-xs font-semibold text-leaf underline-offset-4 hover:underline"
                    >
                      {r.phone}
                    </a>
                    {r.courier_name && (
                      <span className="mt-1 inline-flex items-center rounded-full bg-mint px-2 py-0.5 text-[11px] font-semibold text-pine">
                        Courier: {r.courier_name}
                      </span>
                    )}
                  </td>
                  <td className="max-w-64 text-xs text-pine/80">
                    {r.address && <p className="break-words">{r.address}</p>}
                    {r.medicine_note && (
                      <p className="mt-1 rounded-lg bg-mist/80 px-2 py-1 text-pine-deep">
                        <b>Note:</b> {r.medicine_note}
                      </p>
                    )}
                    {!r.address && !r.medicine_note && <span className="text-pine/45">—</span>}
                  </td>
                  <td className="whitespace-nowrap">
                    <MyWorkStatusPill row={r} />
                  </td>
                  <td className="min-w-80">
                    <MyWorkRowControls row={r} partners={partners} />
                  </td>
                </tr>
              ))}
            </Table>
          </AdminFade>

          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((r) => (
              <AdminStaggerItem key={r.id}>
                <div className="rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)]">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <b className="block truncate text-sm text-pine-deep">{r.name}</b>
                      <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="text-xs font-semibold text-leaf underline-offset-4 hover:underline">
                        {r.phone}
                      </a>
                    </div>
                    <MyWorkStatusPill row={r} />
                  </div>
                  {r.address && <p className="mt-2 text-xs text-pine/75">{r.address}</p>}
                  {r.medicine_note && (
                    <p className="mt-1.5 rounded-xl bg-mist/70 px-2.5 py-1.5 text-xs text-pine-deep">
                      <b>Note:</b> {r.medicine_note}
                    </p>
                  )}
                  <div className="mt-3 border-t border-pine/10 pt-3">
                    <MyWorkRowControls row={r} partners={partners} compact />
                  </div>
                </div>
              </AdminStaggerItem>
            ))}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q || filter ? "No My Work requests match your current filter." : "No My Work requests yet."}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q, filter }} />
    </>
  );
}
