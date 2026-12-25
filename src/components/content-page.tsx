import type { Metadata } from "next";
import { parseSections } from "@/lib/format";
import { getPage } from "@/lib/server/queries";
import { PageBody, PageHeader } from "./page-header";

export async function contentMetadata(slug: string): Promise<Metadata> {
  const page = await getPage(slug);
  return page ? { title: page.title, description: page.intro } : {};
}

/** A text page written in the dashboard. */
export async function ContentPage({ slug }: { slug: string }) {
  const page = await getPage(slug);
  if (!page) throw new Error(`The "${slug}" page is missing from the database.`);
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <PageBody>
        <div className="max-w-[68ch] space-y-9">
          {parseSections(page.body).map((s, i) => (
            <section key={i}>
              {s.heading && <h2 className="text-2xl font-bold tracking-tight">{s.heading}</h2>}
              {s.paragraphs.map((t, n) => <p key={n} className="mt-2 whitespace-pre-line text-lg leading-relaxed">{t}</p>)}
            </section>
          ))}
        </div>
      </PageBody>
    </>
  );
}
