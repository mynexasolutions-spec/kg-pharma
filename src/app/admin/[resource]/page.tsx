import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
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
      return image ? <Image src={image.url} alt="" width={96} height={96} sizes="48px" className="size-12 min-w-12 rounded-lg bg-mist object-contain" /> : <span className="grid size-12 place-items-center rounded-lg bg-mist text-xs">None</span>;
    }
    case "money": return <span className="tabular-nums">{money(Number(value))}</span>;
    case "percent": return `${value}%`;
    case "stock": return Number(value) > 10 ? String(value) : <b className="whitespace-nowrap text-[#8c1d13]">{value ? `${value} left` : "Sold out"}</b>;
    case "boolean": return value ? "Yes" : <b>No</b>;
    case "category": return categories.get(String(value)) ?? "";
    default: return <span className="line-clamp-2">{String(value ?? "")}</span>;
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
  const main = resource.columns.find((c) => !c.as)!;
  return (
    <>
      <AdminHeader title={resource.title} intro={resource.intro}>{!resource.fixed && <Link href={`/admin/${key}/new`} className={button.primary}>Add {resource.one}</Link>}</AdminHeader>
      {(total > 10 || q) && <Search q={q} label={`Search ${resource.title.toLowerCase()}`} />}
      {rows.length ? (
        <Table label={resource.title} head={resource.columns.map((c) => c.label)}>
          {rows.map((row) => (
            <tr key={row.id} className="relative hover:bg-mint">
              {resource.columns.map((c) => (
                <td key={c.name} className={c === main ? "min-w-44" : undefined}>
                  {/* The link's hit area covers the whole row. */}
                  {c === main ? <Link href={`/admin/${key}/${row.id}`} className="font-semibold underline-offset-4 after:absolute after:inset-0 hover:underline"><Cell column={c} value={row[c.name]} categories={categories} /></Link> : <Cell column={c} value={row[c.name]} categories={categories} />}
                </td>
              ))}
            </tr>
          ))}
        </Table>
      ) : <Nothing>{q ? `Nothing matches “${q}”.` : `Nothing here yet. Add your first ${resource.one}.`}</Nothing>}
      <Pager page={page} total={total} size={PAGE_SIZE} params={{ q }} />
    </>
  );
}
