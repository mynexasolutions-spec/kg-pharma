import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageBody, PageHeader } from "@/components/page-header";
import { getSettings } from "@/lib/server/queries";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const { cities } = await getSettings();
  return (
    <>
      <PageHeader
        title="Checkout"
        intro="Fast doorstep delivery with cash on delivery."
        trail={[{ name: "Cart", href: "/cart" }]}
      />
      <PageBody>
        <CheckoutForm cities={cities} />
      </PageBody>
    </>
  );
}
