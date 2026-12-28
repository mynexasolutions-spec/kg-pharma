import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryNav } from "@/components/category-nav";
import { PageBody, PageHeader } from "@/components/page-header";
import { ProductGrid } from "@/components/product-card";
import { ShopView } from "@/components/shop-view";
import { getProducts } from "@/lib/server/queries";

export const metadata: Metadata = { title: "All Products", description: "Browse vitamins, supplements, skin, baby, fitness and personal care products." };

export default async function ShopPage() {
  const products = await getProducts();
  return (
    <>
      <PageHeader title="All Products" intro="Everyday health essentials, delivered to your door."><CategoryNav /></PageHeader>
      <PageBody><Suspense fallback={<ProductGrid items={products.slice(0, 10)} />}><ShopView products={products} /></Suspense></PageBody>
    </>
  );
}
