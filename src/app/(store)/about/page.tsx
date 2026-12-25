import Image from "next/image";
import Link from "next/link";
import { contentMetadata } from "@/components/content-page";
import { PageBody, PageHeader } from "@/components/page-header";
import { parseSections } from "@/lib/format";
import { getPage } from "@/lib/server/queries";
import { button } from "@/lib/ui";

export const generateMetadata = () => contentMetadata("about");

export default async function AboutPage() {
  const page = await getPage("about");
  if (!page) throw new Error("The about page is missing from the database.");
  // The first section is the lead; the rest are listed under it.
  const [lead, ...values] = parseSections(page.body);
  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <PageBody>
        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          {page.image && <Image src={page.image.url} alt="" width={960} height={1140} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[5/4] w-full rounded-3xl object-cover object-[50%_20%] lg:aspect-square" />}
          <div>
            {lead && (
              <>
                <h2 className="text-3xl leading-tight tracking-tight sm:text-4xl sm:leading-tight">{lead.heading}</h2>
                {lead.paragraphs.map((t, i) => <p key={i} className="mt-4 max-w-[60ch] text-lg leading-relaxed">{t}</p>)}
              </>
            )}
            <dl className="mt-8 space-y-6">
              {values.map((v) => <div key={v.heading}><dt className="text-lg font-bold">{v.heading}</dt>{v.paragraphs.map((t, i) => <dd key={i} className="mt-1 max-w-[60ch] leading-relaxed">{t}</dd>)}</div>)}
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className={button.primary}>Shop Products</Link>
              <Link href="/contact" className={`${button.outline} h-12 px-6`}>Contact Us</Link>
            </div>
          </div>
        </div>
      </PageBody>
    </>
  );
}
