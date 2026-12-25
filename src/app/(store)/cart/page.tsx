import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";
import { PageBody, PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Your Cart", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHeader title="Your Cart" />
      <PageBody className="lg:pr-20 min-[1580px]:pr-4"><CartView /></PageBody>
    </>
  );
}
