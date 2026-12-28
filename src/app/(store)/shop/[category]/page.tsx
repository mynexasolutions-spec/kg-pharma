import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryNav } from "@/components/category-nav";
import { PageBody, PageHeader } from "@/components/page-header";
import { ProductGrid } from "@/components/product-card";
import { ShopView } from "@/components/shop-view";
import { getCategories, getProducts } from "@/lib/server/queries";

// Finish rendering before responding, so unknown URLs return a real 404 status.
export const ensureStatic = "navigation";

/** Known categories are built ahead; ones added later are built on their first visit. */
export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.length ? categories.map((c) => ({ category: c.slug })) : [{ category: "none" }];
}

const find = async (params: PageProps<"/shop/[category]">["params"]) => {
  const { category } = await params;
  return (await getCategories()).find((c) => c.slug === category);
};

export async function generateMetadata({ params }: PageProps<"/shop/[category]">): Promise<Metadata> {
  const category = await find(params);
  return category ? { title: category.name, description: `Shop ${category.name.toLowerCase()} at KG Pharma. ${category.tagline}` } : {};
}

export default async function CategoryPage({ params }: PageProps<"/shop/[category]">) {
  const category = await find(params);
  if (!category) notFound();
  const products = (await getProducts()).filter((p) => p.category.slug === category.slug);
  return (
    <>
      <PageHeader title={category.name} intro={<span className="font-serif italic">{category.tagline}</span>} trail={[{ name: "Shop", href: "/shop" }]}><CategoryNav current={category.slug} /></PageHeader>
      <PageBody><Suspense fallback={<ProductGrid items={products.slice(0, 10)} />}><ShopView products={products} hideCategories /></Suspense></PageBody>
    </>
  );
}
