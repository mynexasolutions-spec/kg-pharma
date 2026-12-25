import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageBody, PageHeader } from "@/components/page-header";
import { getSettings } from "@/lib/server/queries";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const { cities } = await getSettings();
  return (
    <>
      <PageHeader title="Checkout" />
      <PageBody className="lg:pr-20 min-[1580px]:pr-4"><CheckoutForm cities={cities} /></PageBody>
    </>
  );
}
