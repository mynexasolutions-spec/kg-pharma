import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PurchasePanel } from "@/components/buy-buttons";
import { ReviewForm } from "@/components/customer-forms";
import { Gallery } from "@/components/gallery";
import { Icon, Rating, Stars } from "@/components/icons";
import { PageBody, PageHeader } from "@/components/page-header";
import { ProductGrid } from "@/components/product-card";
import { discountOf, formatDate, money } from "@/lib/format";
import { getProduct, getProductReviews, getProducts, getSettings } from "@/lib/server/queries";

// Finish rendering before responding, so unknown URLs return a real 404 status.
export const ensureStatic = "navigation";

/** Known products are built ahead; ones added later are built on their first visit. */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.length ? products.slice(0, 200).map((p) => ({ slug: p.slug })) : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/product/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.name, description: product.about, openGraph: { title: product.name, description: product.about, images: product.images.slice(0, 1) } } : {};
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [products, reviews, settings] = await Promise.all([getProducts(), getProductReviews(p.id), getSettings()]);
  const related = [...products.filter((x) => x.category.slug === p.category.slug), ...products.filter((x) => x.category.slug !== p.category.slug && x.flash)].filter((x) => x.id !== p.id).slice(0, 5);
  const discount = discountOf(p);
  const category = `/shop/${p.category.slug}`;
  const facts = [
    ["Pack size", p.size],
    ["How to use", p.directions],
    ["Delivery", settings.shipping_fee ? `${money(settings.shipping_fee)}, or free when you spend over ${money(settings.free_over)}.` : "Free delivery."],
    ["Good to know", settings.disclaimer],
  ].filter(([, text]) => text);

  return (
    <>
      <PageHeader trail={[{ name: "Shop", href: "/shop" }, { name: p.category.name, href: category }]} />
      <PageBody>
        <section className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="relative self-start rounded-3xl bg-mist">
            <Gallery images={p.images} name={p.name} />
            {discount > 0 && <span className="absolute right-5 top-5 rounded-lg bg-amber px-3 py-1.5 font-semibold text-pine-deep">Save {discount}%</span>}
          </div>
          <div className="lg:py-4">
            <Link href={category} className="underline-offset-4 hover:underline">{p.category.name}</Link>
            <h1 className="mt-2 text-balance text-4xl leading-tight tracking-[-0.03em] sm:text-5xl sm:leading-tight">{p.name}</h1>
            <div className="mt-3"><Rating rating={p.rating} count={p.ratingCount} className="size-4" /></div>
            <p className="mt-5 flex items-baseline gap-3">
              <span className="text-3xl font-bold text-leaf">{p.was && <span className="sr-only">Now </span>}{money(p.price)}</span>
              {p.was && <s className="text-xl"><span className="sr-only">Was </span>{money(p.was)}</s>}
            </p>
            {p.stock <= 5 && <p className="mt-3 font-semibold text-[#8c1d13]">{p.stock ? `Only ${p.stock} left in stock` : "Sold out"}</p>}
            {p.about && <p className="mt-5 max-w-[58ch] whitespace-pre-line text-lg leading-relaxed">{p.about}</p>}
            {p.points.length > 0 && (
              <ul className="mt-5 space-y-2">
                {p.points.map((point) => <li key={point} className="flex items-center gap-2.5"><Icon name="check" className="shrink-0 text-leaf" />{point}</li>)}
              </ul>
            )}
            <PurchasePanel product={p} />
            <dl className="mt-9 divide-y divide-pine/10 border-y border-pine/10">
              {facts.map(([term, text]) => <div key={term} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr]"><dt className="font-bold">{term}</dt><dd className="leading-relaxed">{text}</dd></div>)}
            </dl>
          </div>
        </section>
        <section aria-labelledby="product-reviews" className="mt-20">
          <h2 id="product-reviews" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Customer reviews</h2>
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_26rem]">
            {reviews.length ? (
              <ul className="divide-y divide-pine/10">
                {reviews.map((r) => (
                  <li key={r.id} className="py-5 first:pt-0">
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1"><Stars filled={r.rating} className="size-4" /><span className="sr-only">{r.rating} out of 5</span><b>{r.name}</b><span className="text-sm">{formatDate(r.created_at)}</span></p>
                    <p className="mt-2 max-w-[65ch] whitespace-pre-line leading-relaxed">{r.body}</p>
                  </li>
                ))}
              </ul>
            ) : <p>No written reviews yet.</p>}
            <ReviewForm productId={p.id} slug={p.slug} />
          </div>
        </section>
        {related.length > 0 && (
          <section aria-labelledby="related" className="mt-20">
            <h2 id="related" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">You may also like</h2>
            <ProductGrid items={related} />
          </section>
        )}
      </PageBody>
    </>
  );
}
