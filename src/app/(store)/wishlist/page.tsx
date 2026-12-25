import type { Metadata } from "next";
import { WishlistView } from "@/components/cart-view";
import { PageBody, PageHeader } from "@/components/page-header";
import { getProducts } from "@/lib/server/queries";

export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };

export default async function WishlistPage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader title="Wishlist" intro="Products you have saved for later." />
      <PageBody><WishlistView products={products} /></PageBody>
    </>
  );
}
