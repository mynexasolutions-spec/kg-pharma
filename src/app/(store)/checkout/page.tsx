import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageBody, PageHeader } from "@/components/page-header";
import { getSettings } from "@/lib/server/queries";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default async function CheckoutPage() {
  const { cities, upi_id, payment_note, phone } = await getSettings();
  return (
    <>
      <PageHeader
        title="Checkout"
        intro="Review your delivery details and complete your order."
        trail={[{ name: "Cart", href: "/cart" }]}
      />
      <PageBody>
        <CheckoutForm cities={cities} upiId={upi_id} paymentNote={payment_note} supportPhone={phone} />
      </PageBody>
    </>
  );
}
