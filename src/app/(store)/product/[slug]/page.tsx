import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PurchasePanel } from "@/components/buy-buttons";
import { ReviewForm } from "@/components/customer-forms";
import { Gallery } from "@/components/gallery";
import { Icon, Rating, Stars } from "@/components/icons";
import { FadeIn, StaggerItem, StaggerList } from "@/components/motion";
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

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "C";
}

export default async function ProductPage({ params }: PageProps<"/product/[slug]">) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const [products, reviews, settings] = await Promise.all([getProducts(), getProductReviews(p.id), getSettings()]);
  const related = [
    ...products.filter((x) => x.category.slug === p.category.slug),
    ...products.filter((x) => x.category.slug !== p.category.slug && x.flash),
  ]
    .filter((x) => x.id !== p.id)
    .slice(0, 5);
  const discount = discountOf(p);
  const savings = p.was && p.was > p.price ? p.was - p.price : 0;
  const category = `/shop/${p.category.slug}`;
  const facts = [
    { label: "Pack size", text: p.size },
    { label: "How to use", text: p.directions },
    {
      label: "Delivery",
      text: settings.shipping_fee
        ? `${money(settings.shipping_fee)}, or free on orders over ${money(settings.free_over)}.`
        : "Free delivery.",
    },
    { label: "Good to know", text: settings.disclaimer },
  ].filter((f) => f.text);

  return (
    <>
      <PageHeader trail={[{ name: "Shop", href: "/shop" }, { name: p.category.name, href: category }]} />
      <PageBody className="space-y-14 sm:space-y-20">
        {/* Main Product Showcase */}
        <section className="grid items-start gap-7 lg:grid-cols-12 lg:gap-12">
          {/* Left: Gallery */}
          <FadeIn className="lg:sticky lg:top-24 lg:col-span-6">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-pine/10 bg-linear-to-b from-mist to-white shadow-[0_12px_36px_-22px_rgba(1,60,44,0.22)]">
              <div className="pointer-events-none absolute inset-x-3.5 top-3.5 z-10 flex items-center justify-between gap-2 sm:inset-x-5 sm:top-5">
                {p.flash ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/35 bg-cream/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em] text-pine-deep shadow-2xs backdrop-blur-xs">
                    <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
                    Flash Deal
                  </span>
                ) : (
                  <span />
                )}
                {discount > 0 && (
                  <span className="rounded-full bg-amber px-3 py-1 text-xs font-bold text-pine-deep shadow-xs">
                    Save {discount}%
                  </span>
                )}
              </div>
              <Gallery images={p.images} name={p.name} />
            </div>
          </FadeIn>

          {/* Right: Purchase & Details */}
          <FadeIn delay={0.06} className="lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href={category}
                className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3.5 py-1 text-xs font-bold text-pine transition hover:bg-pine hover:text-white"
              >
                {p.category.name}
              </Link>
              {p.stock === 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fdecea] px-3 py-1 text-xs font-semibold text-[#8c1d13]">
                  <span className="size-1.5 rounded-full bg-[#dc2626]" aria-hidden="true" />
                  Sold out
                </span>
              ) : p.stock <= 5 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4de] px-3 py-1 text-xs font-semibold text-[#854d0e]">
                  <span className="size-1.5 animate-pulse rounded-full bg-amber" aria-hidden="true" />
                  Only {p.stock} left
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e3f9ec] px-3 py-1 text-xs font-semibold text-pine">
                  <span className="size-1.5 rounded-full bg-leaf" aria-hidden="true" />
                  In stock
                </span>
              )}
            </div>

            <h1 className="mt-3 text-balance text-2xl font-bold leading-tight tracking-[-0.03em] text-pine-deep sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
              {p.name}
            </h1>

            <div className="mt-3">
              <a href="#product-reviews" className="inline-flex rounded-lg py-0.5 underline-offset-4 hover:underline">
                <Rating rating={p.rating} count={p.ratingCount} className="size-4" />
              </a>
            </div>

            {/* Price Card */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-pine/10 bg-mist/75 px-4 py-3.5 sm:px-5">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold tabular-nums tracking-tight text-leaf sm:text-4xl">
                  {p.was && <span className="sr-only">Now </span>}
                  {money(p.price)}
                </span>
                {p.was && (
                  <s className="text-lg tabular-nums text-pine/45 sm:text-xl">
                    <span className="sr-only">Was </span>
                    {money(p.was)}
                  </s>
                )}
              </div>
              {savings > 0 && (
                <span className="rounded-full bg-[#e3f9ec] px-3 py-1 text-xs font-bold text-pine">
                  You save {money(savings)}
                </span>
              )}
            </div>

            {p.about && (
              <p className="mt-5 max-w-[60ch] whitespace-pre-line text-base leading-relaxed text-pine/85 sm:text-lg">
                {p.about}
              </p>
            )}

            {p.points.length > 0 && (
              <ul className="mt-5 grid gap-2 rounded-2xl border border-leaf/15 bg-mint/45 p-4 sm:grid-cols-2">
                {p.points.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm font-medium text-pine-deep">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-leaf/15 text-leaf" aria-hidden="true">
                      <Icon name="check" className="size-3.5" />
                    </span>
                    <span className="leading-snug">{point}</span>
                  </li>
                ))}
              </ul>
            )}

            <PurchasePanel product={p} />

            {/* Trust Micro-Bar */}
            <ul className="mt-5 grid grid-cols-3 gap-2 sm:gap-2.5">
              {[
                {
                  label: "100% Genuine",
                  d: "M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Zm-2.5 9 1.8 1.8L15 10",
                },
                {
                  label: "Cash on Delivery",
                  d: "M3 7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9Zm9 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6.5 12h.01M17.5 12h.01",
                },
                {
                  label: "Fast Dispatch",
                  d: "M3 6.5h11v9H3v-9Zm11 3h4l3 3v3h-7v-6Zm-7.5 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Zm10 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
                },
              ].map((item) => (
                <li
                  key={item.label}
                  className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-pine/10 bg-mist/70 px-2 py-3 text-center transition-colors hover:border-leaf/30 hover:bg-mint/45 sm:flex-row sm:gap-2 sm:px-3"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-mint text-leaf ring-1 ring-leaf/15" aria-hidden="true">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d={item.d} />
                    </svg>
                  </span>
                  <span className="text-[11px] font-semibold leading-tight text-pine-deep sm:text-xs">{item.label}</span>
                </li>
              ))}
            </ul>

            {/* Product Facts */}
            {facts.length > 0 && (
              <dl className="mt-7 divide-y divide-pine/10 rounded-2xl border border-pine/10 bg-white px-4 shadow-2xs sm:px-5">
                {facts.map((f) => (
                  <div key={f.label} className="grid gap-1 py-3.5 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                    <dt className="text-xs font-bold uppercase tracking-[0.08em] text-pine/65 sm:pt-0.5">{f.label}</dt>
                    <dd className="text-sm leading-relaxed text-pine-deep">{f.text}</dd>
                  </div>
                ))}
              </dl>
            )}
          </FadeIn>
        </section>

        {/* Customer Reviews */}
        <section id="product-reviews" aria-labelledby="reviews-heading" className="scroll-mt-24">
          <FadeIn className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-leaf">Verified Feedback</span>
              <h2 id="reviews-heading" className="mt-1 text-2xl font-bold tracking-tight text-pine-deep sm:text-3xl">
                Customer reviews
              </h2>
            </div>
            <Rating rating={p.rating} count={p.ratingCount} className="size-4" />
          </FadeIn>

          <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-7">
              {reviews.length ? (
                <StaggerList className="grid gap-3.5">
                  {reviews.map((r) => (
                    <StaggerItem key={r.id}>
                      <article className="rounded-2xl border border-pine/10 bg-white p-4 shadow-2xs sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold text-pine">
                              {initials(r.name)}
                            </span>
                            <div>
                              <b className="block text-sm text-pine-deep">{r.name}</b>
                              <span className="block text-xs text-pine/60">{formatDate(r.created_at)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Stars filled={r.rating} className="size-4" />
                            <span className="sr-only">{r.rating} out of 5</span>
                          </div>
                        </div>
                        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-pine/85 sm:text-base">{r.body}</p>
                      </article>
                    </StaggerItem>
                  ))}
                </StaggerList>
              ) : (
                <div className="rounded-2xl border border-dashed border-pine/20 bg-mist/50 px-5 py-10 text-center text-sm text-pine/75">
                  No written reviews yet. Be the first verified buyer to share feedback.
                </div>
              )}
            </div>

            <div className="lg:sticky lg:top-24 lg:col-span-5">
              <ReviewForm productId={p.id} slug={p.slug} />
            </div>
          </div>
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section aria-labelledby="related-heading">
            <FadeIn className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-leaf">Explore More</span>
                <h2 id="related-heading" className="mt-1 text-2xl font-bold tracking-tight text-pine-deep sm:text-3xl">
                  You may also like
                </h2>
              </div>
              <Link href={category} className="inline-flex items-center gap-1.5 text-sm font-semibold text-leaf hover:text-pine">
                More in {p.category.name} <Icon name="arrow" className="size-4" />
              </Link>
            </FadeIn>
            <ProductGrid items={related} />
          </section>
        )}
      </PageBody>
    </>
  );
}
