import type { Metadata } from "next";
import { MessageActions } from "@/components/admin/row-actions";
import { AdminHeader, Card, Nothing, Pager } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/format";
import { listMessages, listParams, PAGE_SIZE } from "@/lib/server/admin";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  const { page } = await listParams(searchParams);
  const { rows, total } = await listMessages(page);
  return (
    <>
      <AdminHeader title="Messages" intro="Sent from the contact page. Reply by phone or email, then mark them as done." />
      {rows.length ? (
        <ul className="grid gap-3">
          {rows.map((m) => (
            <li key={m.id}>
              <Card className={m.handled ? "opacity-75" : ""}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <p className="min-w-0 break-words"><b>{m.name}</b>{!m.handled && <span className="ml-2 rounded-full bg-[#fff1d6] px-2.5 py-1 text-xs font-semibold text-[#7a4600]">New</span>}<span className="mt-1 block text-sm">{m.contact}{m.order_number && `, order ${m.order_number}`}, {formatDateTime(m.created_at)}</span></p>
                  <MessageActions id={m.id} handled={m.handled} />
                </div>
                <p className="mt-3 max-w-[70ch] whitespace-pre-line break-words">{m.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      ) : <Nothing>No messages yet.</Nothing>}
      <Pager page={page} total={total} size={PAGE_SIZE} />
    </>
  );
}
