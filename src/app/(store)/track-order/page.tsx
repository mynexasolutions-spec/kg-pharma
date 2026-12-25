import type { Metadata } from "next";
import { TrackForm } from "@/components/customer-forms";
import { PageBody, PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Track Your Order", robots: { index: false } };

export default function TrackOrderPage() {
  return (
    <>
      <PageHeader title="Track Your Order" intro="Enter your order number and the phone number you gave us." />
      <PageBody><TrackForm /></PageBody>
    </>
  );
}
