import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminFade, AdminStagger, AdminStaggerItem } from "@/components/admin/motion";
import { AdminHeader, Nothing, Pager, Search, Table } from "@/components/admin/ui";
import { resources, type Column, type Value } from "@/lib/admin-resources";
import { money } from "@/lib/format";
import { categoryOptions, listParams, listRecords, PAGE_SIZE } from "@/lib/server/admin";
import type { StoredImage } from "@/lib/types";
import { button } from "@/lib/ui";

const find = (key: string) => (Object.hasOwn(resources, key) ? resources[key] : undefined);

export async function generateMetadata({ params }: PageProps<"/admin/[resource]">): Promise<Metadata> {
  return { title: find((await params).resource)?.title };
}

function Cell({ column, value, categories }: { column: Column; value: Value; categories: Map<string, string> }) {
  switch (column.as) {
    case "image": {
      const image = (Array.isArray(value) ? value[0] : value) as StoredImage | null | undefined;
      return image ? (
        <Image src={image.url} alt="" width={96} height={96} sizes="48px" className="size-12 min-w-12 rounded-xl border border-pine/10 bg-mist object-contain" />
      ) : (
        <span className="grid size-12 min-w-12 place-items-center rounded-xl border border-dashed border-pine/20 bg-mist text-[11px] font-medium text-pine/55">
          None
        </span>
      );
    }
    case "money":
      return <span className="font-semibold tabular-nums text-pine-deep">{money(Number(value))}</span>;
    case "percent":
      return <span className="inline-flex rounded-full bg-mint px-2.5 py-0.5 text-xs font-semibold text-pine">{String(value)}%</span>;
    case "stock":
      return Number(value) > 10 ? (
        <span className="tabular-nums font-medium text-pine">{String(value)}</span>
      ) : (
        <span
          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            Number(value) === 0 ? "bg-[#fdecea] text-[#8c1d13]" : "bg-[#fff4de] text-[#854d0e]"
          }`}
        >
          {value ? `${value} left` : "Sold out"}
        </span>
      );
    case "boolean":
      return value ? (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f9ec] px-2.5 py-0.5 text-xs font-semibold text-pine">
          <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
          Visible
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#64748b]">
          <span className="size-1.5 rounded-full bg-[#94a3b8]" aria-hidden="true" />
          Hidden
        </span>
      );
    case "category": {
      const name = categories.get(String(value)) ?? "";
      return name ? <span className="inline-flex rounded-full bg-mist px-2.5 py-0.5 text-xs font-medium text-pine">{name}</span> : "";
    }
    default:
      return <span className="line-clamp-2">{String(value ?? "")}</span>;
  }
}

export default async function ResourcePage({ params, searchParams }: PageProps<"/admin/[resource]">) {
  const { resource: key } = await params;
  const resource = find(key);
  if (!resource) notFound();
  const { q, page } = await listParams(searchParams);
  const needsCategories = resource.columns.some((c) => c.as === "category");
  const [{ rows, total }, options] = await Promise.all([listRecords(resource, q, page), needsCategories ? categoryOptions() : []]);
  const categories = new Map(options.map((c) => [c.id, c.name]));
  const imageCol = resource.columns.find((c) => c.as === "image");
  const main = resource.columns.find((c) => !c.as)!;
  const metaCols = resource.columns.filter((c) => c !== imageCol && c !== main);

  return (
    <>
      <AdminHeader title={resource.title} intro={resource.intro}>
        {!resource.fixed && (
          <Link href={`/admin/${key}/new`} className={`${button.primary} h-11 w-full px-5 shadow-xs sm:w-auto`}>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add {resource.one}
          </Link>
        )}
      </AdminHeader>

      {(total > 10 || q) && (
        <AdminFade delay={0.04}>
          <Search q={q} label={`Search ${resource.title.toLowerCase()}`} />
        </AdminFade>
      )}

      {rows.length ? (
        <>
          <AdminFade delay={0.08} className="hidden md:block">
            <Table label={resource.title} head={resource.columns.map((c) => c.label)}>
              {rows.map((row) => (
                <tr key={row.id} className="relative transition-colors hover:bg-mint/55">
                  {resource.columns.map((c) => (
                    <td key={c.name} className={c === main ? "min-w-48" : undefined}>
                      {/* The link's hit area covers the whole row. */}
                      {c === main ? (
                        <Link href={`/admin/${key}/${row.id}`} className="font-semibold text-pine-deep underline-offset-4 after:absolute after:inset-0 hover:underline">
                          <Cell column={c} value={row[c.name]} categories={categories} />
                        </Link>
                      ) : (
                        <Cell column={c} value={row[c.name]} categories={categories} />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </Table>
          </AdminFade>

          <AdminStagger className="grid gap-3 md:hidden">
            {rows.map((row) => (
              <AdminStaggerItem key={row.id}>
                <Link
                  href={`/admin/${key}/${row.id}`}
                  className="flex items-start gap-3 rounded-2xl border border-pine/10 bg-white p-3.5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_8px_20px_-14px_rgb(2_79_58/0.1)] transition active:scale-[0.99]"
                >
                  {imageCol && (
                    <div className="shrink-0 pt-0.5">
                      <Cell column={imageCol} value={row[imageCol.name]} categories={categories} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-pine-deep">
                      <Cell column={main} value={row[main.name]} categories={categories} />
                    </div>
                    {metaCols.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-pine/75">
                        {metaCols.map((c) => {
                          const val = row[c.name];
                          if (val === null || val === undefined || val === "") return null;
                          return (
                            <span key={c.name} className="inline-flex items-center gap-1">
                              {!c.as && <span className="text-pine/55">{c.label}:</span>}
                              <Cell column={c} value={val} categories={categories} />
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </Link>
              </AdminStaggerItem>
            ))}
          </AdminStagger>
        </>
      ) : (
        <Nothing>{q ? `Nothing matches “${q}”.` : `Nothing here yet. Add your first ${resource.one}.`}</Nothing>
      )}

      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q }} />
    </>
  );
}
