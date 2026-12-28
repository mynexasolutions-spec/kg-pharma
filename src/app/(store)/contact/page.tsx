import type { Metadata } from "next";
import { ContactForm } from "@/components/customer-forms";
import { Icon } from "@/components/icons";
import { FadeIn, StaggerItem, StaggerList } from "@/components/motion";
import { PageBody, PageHeader } from "@/components/page-header";
import { digits } from "@/lib/format";
import { getSettings } from "@/lib/server/queries";

export const metadata: Metadata = { title: "Contact Us", description: "Call, message or visit KG Pharma." };

export default async function ContactPage() {
  const site = await getSettings();
  const whatsappUrl = `https://wa.me/${digits(site.whatsapp)}?text=${encodeURIComponent(site.whatsapp_message)}`;
  const mapQuery = encodeURIComponent(site.address || "Dhaka");
  const mapEmbedUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
  const mapExternalUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const cards = [
    {
      kind: "phone" as const,
      title: "Call Us",
      value: site.phone,
      note: "Speak directly with our team",
      href: `tel:${site.phone.replace(/\s/g, "")}`,
      tone: "bg-mint text-leaf",
    },
    {
      kind: "whatsapp" as const,
      title: "WhatsApp",
      value: site.whatsapp,
      note: "Quick chat & order help",
      href: whatsappUrl,
      external: true,
      tone: "bg-[#e3f9ec] text-[#15803d]",
    },
    {
      kind: "mail" as const,
      title: "Email",
      value: site.email,
      note: "We reply within business hours",
      href: `mailto:${site.email}`,
      tone: "bg-[#e8f0fe] text-[#1e40af]",
    },
    {
      kind: "clock" as const,
      title: "Opening Hours",
      value: site.hours,
      note: site.address,
      tone: "bg-cream text-[#854d0e]",
    },
  ];

  return (
    <>
      <PageHeader title="Contact Us" intro="Questions about a product, delivery or an order? Reach us quickly by phone, WhatsApp, email, or message." />
      <PageBody className="space-y-8 sm:space-y-10">
        {/* Quick Contact Cards */}
        <StaggerList className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((c) => {
            const inner = (
              <div className="flex h-full items-start gap-3.5 rounded-2xl border border-pine/10 bg-white p-4 shadow-[0_1px_2px_rgb(2_79_58/0.04),0_10px_24px_-16px_rgb(2_79_58/0.12)] transition hover:border-leaf/40 hover:bg-mint/30 sm:p-5">
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${c.tone}`} aria-hidden="true">
                  {c.kind === "whatsapp" ? (
                    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                    </svg>
                  ) : (
                    <Icon name={c.kind} className="size-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <span className="block text-xs font-bold uppercase tracking-[0.1em] text-pine/60">{c.title}</span>
                  <b className="mt-0.5 block break-words text-sm font-bold text-pine-deep sm:text-base">{c.value}</b>
                  <span className="mt-1 block truncate text-xs text-pine/70">{c.note}</span>
                </div>
              </div>
            );

            return (
              <StaggerItem key={c.title}>
                {c.href ? (
                  <a
                    href={c.href}
                    target={c.external ? "_blank" : undefined}
                    rel={c.external ? "noopener noreferrer" : undefined}
                    className="block h-full"
                  >
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </StaggerItem>
            );
          })}
        </StaggerList>

        {/* Form + Embedded Responsive Map */}
        <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <FadeIn className="lg:col-span-6">
            <ContactForm />
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-6">
            <section
              aria-label="Store location map"
              className="overflow-hidden rounded-3xl border border-pine/12 bg-white shadow-[0_1px_2px_rgb(2_79_58/0.04),0_16px_40px_-20px_rgba(1,60,44,0.22)]"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pine/10 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint text-leaf">
                    <Icon name="pin" className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-pine-deep sm:text-lg">Find Our Store</h2>
                    <p className="truncate text-xs text-pine/70 sm:text-sm">{site.address}</p>
                  </div>
                </div>
                <a
                  href={mapExternalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-pine/20 bg-mist px-3.5 text-xs font-semibold text-pine transition hover:border-pine hover:bg-pine hover:text-white"
                >
                  Open in Maps ↗
                </a>
              </div>

              <div className="relative bg-mist">
                <iframe
                  title={`Map showing ${site.address}`}
                  src={mapEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-72 w-full border-0 sm:h-80 lg:h-[24rem]"
                />
              </div>

              <div className="border-t border-pine/10 bg-mint/65 px-5 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-leaf">Delivery Coverage</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {site.cities.map((city) => (
                    <span
                      key={city}
                      className="inline-flex items-center rounded-full border border-pine/12 bg-white px-3 py-1 text-xs font-semibold text-pine-deep"
                    >
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </section>
          </FadeIn>
        </div>
      </PageBody>
    </>
  );
}
