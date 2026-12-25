import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { PageBody, PageHeader } from "@/components/page-header";
import { getFaqs } from "@/lib/server/queries";

export const metadata: Metadata = { title: "FAQ", description: "Answers about ordering, delivery, payment and our products." };

export default async function FaqPage() {
  const faqs = await getFaqs();
  const topics = [...new Set(faqs.map((f) => f.topic))];
  return (
    <>
      <PageHeader title="Frequently Asked Questions" intro={<>Can&apos;t find your answer? <Link href="/contact" className="underline underline-offset-4">Contact us</Link>.</>} />
      <PageBody className="space-y-12">
        {topics.map((topic) => (
          <section key={topic} className="grid gap-3 lg:grid-cols-[18rem_1fr]">
            <h2 className="text-2xl font-bold tracking-tight">{topic}</h2>
            <div className="divide-y divide-pine/10 border-y border-pine/10">
              {faqs.filter((f) => f.topic === topic).map((item) => (
                <details key={item.id} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {item.question}<Icon name="chevron" className="shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="max-w-[65ch] whitespace-pre-line pb-5 leading-relaxed">{item.answer}</p>
                </details>
              ))}
            </div>
          </section>
        ))}
      </PageBody>
    </>
  );
}
