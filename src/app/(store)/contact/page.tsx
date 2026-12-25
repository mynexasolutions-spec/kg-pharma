import type { Metadata } from "next";
import { ContactForm } from "@/components/customer-forms";
import { Icon } from "@/components/icons";
import { PageBody, PageHeader } from "@/components/page-header";
import { getSettings } from "@/lib/server/queries";

export const metadata: Metadata = { title: "Contact Us", description: "Call, message or visit KG Pharma." };

export default async function ContactPage() {
  const site = await getSettings();
  const ways = [
    { icon: "phone", title: "Call", text: site.phone, href: `tel:${site.phone.replace(/\s/g, "")}` },
    { icon: "mail", title: "Email", text: site.email, href: `mailto:${site.email}` },
    { icon: "pin", title: "Visit", text: site.address },
    { icon: "clock", title: "Opening hours", text: site.hours },
  ] as const;
  return (
    <>
      <PageHeader title="Contact Us" intro="Questions about a product or an order? We are happy to help." />
      <PageBody className="grid items-start gap-10 lg:grid-cols-2">
        <ul className="divide-y divide-pine/10">
          {ways.map((w) => (
            <li key={w.title} className="flex items-center gap-4 py-5">
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-mint"><Icon name={w.icon} /></span>
              <div className="min-w-0">
                <h2 className="font-bold">{w.title}</h2>
                {"href" in w ? <a href={w.href} className="break-words underline underline-offset-4">{w.text}</a> : <p>{w.text}</p>}
              </div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </PageBody>
    </>
  );
}
