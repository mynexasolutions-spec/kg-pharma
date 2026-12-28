import Image from "next/image";
import Link from "next/link";
import { contentMetadata } from "@/components/content-page";
import { FadeIn, StaggerItem, StaggerList } from "@/components/motion";
import { PageBody, PageHeader } from "@/components/page-header";
import { parseSections } from "@/lib/format";
import { getPage, getSettings } from "@/lib/server/queries";
import { button } from "@/lib/ui";

export const generateMetadata = () => contentMetadata("about");

export default async function AboutPage() {
  const [page, site] = await Promise.all([getPage("about"), getSettings()]);
  if (!page) throw new Error("The about page is missing from the database.");
  // The first section is the lead; the rest become value pillars below.
  const [lead, ...values] = parseSections(page.body);

  const highlights = [
    { value: `${site.stat_value ?? 98}%`, label: "Customer satisfaction" },
    { value: `${site.cities.length}+`, label: "Cities delivered" },
    { value: "100%", label: "Sourced with care" },
  ];

  return (
    <>
      <PageHeader title={page.title} intro={page.intro} />
      <PageBody className="space-y-12 sm:space-y-16">
        {/* Hero Story Split */}
        <section aria-label="Our story" className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <FadeIn className="order-2 lg:order-1 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-mint px-3.5 py-1 text-xs font-bold uppercase tracking-[0.14em] text-leaf">
              <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
              About KG Pharma
            </span>

            {lead && (
              <>
                <h2 className="mt-4 text-balance text-2xl font-bold leading-tight tracking-tight text-pine-deep sm:text-4xl sm:leading-tight">
                  {lead.heading}
                </h2>
                <div className="mt-4 space-y-4">
                  {lead.paragraphs.map((t, i) => (
                    <p key={i} className="max-w-[60ch] text-base leading-relaxed text-pine/85 sm:text-lg">
                      {t}
                    </p>
                  ))}
                </div>
              </>
            )}

            <dl className="mt-7 grid grid-cols-3 gap-2.5 sm:gap-3.5">
              {highlights.map((h) => (
                <div key={h.label} className="rounded-2xl border border-pine/10 bg-mist/80 p-3 sm:p-4">
                  <dt className="text-[11px] font-medium leading-snug text-pine/70 sm:text-xs">{h.label}</dt>
                  <dd className="mt-1 text-xl font-bold tracking-tight tabular-nums text-pine-deep sm:text-2xl">{h.value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className={`${button.primary} w-full sm:w-auto`}>
                Shop Products
              </Link>
              <Link href="/contact" className={`${button.outline} h-12 w-full px-6 sm:w-auto`}>
                Contact Us
              </Link>
            </div>
          </FadeIn>

          {page.image && (
            <FadeIn delay={0.08} className="order-1 lg:order-2 lg:col-span-6">
              <div className="relative overflow-hidden rounded-[1.75rem] border border-pine/10 bg-mint shadow-[0_24px_60px_-24px_rgba(1,60,44,0.3)] sm:rounded-[2rem]">
                <Image
                  src={page.image.url}
                  alt={page.title}
                  width={960}
                  height={1140}
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="aspect-[5/4] w-full object-cover object-[50%_20%] lg:aspect-[6/5]"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-white/40 bg-white/90 px-4 py-3 backdrop-blur-md sm:inset-x-5 sm:bottom-5">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-leaf">Doorstep Wellness</p>
                  <p className="mt-0.5 text-sm font-semibold text-pine-deep">
                    {site.hours} · Cash on delivery across {site.cities.join(", ")}
                  </p>
                </div>
              </div>
            </FadeIn>
          )}
        </section>

        {/* Core Values Grid */}
        {values.length > 0 && (
          <section aria-label="Our values">
            <FadeIn className="mb-6 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-leaf">Why Choose Us</span>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-pine-deep sm:text-3xl">
                Care you can count on, <span className="font-serif italic font-normal">every day</span>
              </h2>
            </FadeIn>

            <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {values.map((v, idx) => (
                <StaggerItem key={v.heading}>
                  <div className="flex h-full flex-col justify-between rounded-3xl border border-pine/10 bg-white p-5 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_12px_28px_-16px_rgb(2_79_58/0.12)] transition hover:border-leaf/40 hover:bg-mint/25 sm:p-6">
                    <div>
                      <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint text-xs font-bold tabular-nums text-leaf">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <h3 className="mt-4 text-lg font-bold tracking-tight text-pine-deep">{v.heading}</h3>
                      <div className="mt-2 space-y-2">
                        {v.paragraphs.map((t, i) => (
                          <p key={i} className="text-sm leading-relaxed text-pine/80 sm:text-base">
                            {t}
                          </p>
                        ))}
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerList>
          </section>
        )}

        {/* CTA Banner */}
        <FadeIn>
          <div className="on-pine relative overflow-hidden rounded-[1.75rem] bg-linear-to-br from-pine via-[#024735] to-pine-deep p-6 text-white sm:rounded-[2rem] sm:p-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-leaf/30 blur-3xl" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Ready to explore daily essentials?
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                  Browse vitamins, skincare, baby care and health products delivered right to your door.
                </p>
              </div>
              <div className="flex w-full flex-wrap gap-3 lg:w-auto">
                <Link href="/shop" className={`${button.buy} h-12 w-full px-7 sm:w-auto`}>
                  Browse Store
                </Link>
                <Link href="/faq" className="inline-flex h-12 w-full items-center justify-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/15 sm:w-auto">
                  Read FAQ
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </PageBody>
    </>
  );
}
