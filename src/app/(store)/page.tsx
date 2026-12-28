import Image from "next/image";
import Link from "next/link";
import { ClaimButton } from "@/components/actions";
import { BestSellers } from "@/components/best-sellers";
import { Brands } from "@/components/brands";
import { Carousel } from "@/components/carousel";
import { Icon, Stars } from "@/components/icons";
import { Marquee } from "@/components/marquee";
import { CategoryGridMotion, CategoryItemMotion, FadeIn, HeroItem, HeroParallax, HeroStatCard, HeroText, PromoCardMotion, PromoParallaxVisual } from "@/components/motion";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { getCategories, getProducts, getSettings, getTestimonials } from "@/lib/server/queries";
import type { Category, Product, Settings } from "@/lib/types";
import { button } from "@/lib/ui";

function Hero({ settings: site }: { settings: Settings }) {
  const statOverlay = (
    <>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-pine-deep/60 via-pine-deep/15 to-transparent" />
      {site.stat_value !== null && (
        <HeroStatCard className="absolute bottom-2.5 left-2.5 right-2.5 rounded-2xl border border-white/70 bg-white/90 p-2.5 text-pine shadow-[0_14px_34px_-12px_rgba(1,60,44,0.4)] backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-auto sm:w-[19.5rem] sm:rounded-3xl sm:p-4">
          <div className="flex items-center justify-between gap-2.5 sm:gap-3">
            <p className="text-2xl font-semibold leading-none tracking-[-0.04em] sm:text-[2.5rem]">
              {site.stat_value}
              <sup className="ml-0.5 text-base font-medium text-leaf sm:text-xl">%</sup>
            </p>
            {site.stat_images.length > 0 && (
              <div className="flex shrink-0 -space-x-2 sm:-space-x-2.5">
                {site.stat_images.map((i) => (
                  <Image
                    key={i.url}
                    src={i.url}
                    alt=""
                    width={44}
                    height={44}
                    className="size-7 rounded-full border-2 border-white object-cover shadow-sm ring-1 ring-pine/10 sm:size-10"
                  />
                ))}
              </div>
            )}
          </div>
          <p className="mt-1.5 border-t border-pine/10 pt-1.5 text-[0.7rem] font-medium leading-snug text-pine/80 sm:mt-2.5 sm:pt-2 sm:text-[0.8125rem] sm:leading-snug">
            {site.stat_text}
          </p>
        </HeroStatCard>
      )}
    </>
  );

  return (
    <div className="on-pine rounded-b-[1.75rem] bg-pine text-white sm:rounded-b-[2rem]">
      <section className="grid items-center gap-5 px-4 pb-4 pt-5 sm:gap-8 sm:px-8 sm:pb-5 sm:pt-7 lg:grid-cols-2 lg:gap-10 lg:pb-6 lg:pt-6">
        <HeroText className="sm:px-4 lg:pl-8">
          <HeroItem>
            <h1 className="max-w-[8.4em] text-[2.2rem] font-medium leading-[1.08] tracking-[-0.035em] sm:text-6xl lg:text-5xl xl:text-7xl xl:leading-[1.1]">
              {site.hero_title}
            </h1>
          </HeroItem>
          <HeroItem>
            <p className="mt-3 max-w-[34ch] text-base leading-relaxed text-white/90 sm:mt-5 sm:text-lg xl:mt-6 xl:text-xl xl:leading-relaxed">
              {site.hero_text}
            </p>
          </HeroItem>
          <HeroItem>
            <Link href="/shop" className="mt-5 flex h-12 w-fit items-center gap-2.5 rounded-full bg-mint px-6 text-sm font-semibold text-pine transition-all duration-200 hover:bg-white active:scale-[0.97] sm:mt-7 sm:h-14 sm:gap-3 sm:px-7 sm:text-base lg:mt-8">
              {site.hero_button} <Icon name="arrow" />
            </Link>
          </HeroItem>
        </HeroText>
        <HeroParallax
          overlay={statOverlay}
          className="group relative aspect-[16/10] max-h-[250px] w-full overflow-hidden rounded-[1.5rem] bg-pine-deep shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)] ring-1 ring-white/15 sm:aspect-[16/10] sm:max-h-[400px] sm:rounded-[2rem] lg:aspect-[5/4] lg:max-h-[480px] xl:max-h-[520px]"
        >
          {site.hero_image && (
            <Image
              src={site.hero_image.url}
              alt=""
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover object-[60%_30%] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          )}
        </HeroParallax>
      </section>
    </div>
  );
}

function Categories({ categories }: { categories: Category[] }) {
  return (
    <section aria-label="Shop by category">
      <CategoryGridMotion className="grid grid-cols-2 gap-x-2 gap-y-8 sm:grid-cols-3 sm:gap-y-9 lg:grid-cols-6">
        {categories.map((c) => (
          <CategoryItemMotion key={c.slug}>
            <Link href={`/shop/${c.slug}`} className="group flex w-full flex-col items-center rounded-2xl text-center">
              <span className="grid size-32 place-items-center rounded-full bg-mint ring-1 ring-pine/5 transition-shadow duration-300 group-hover:shadow-lg group-hover:shadow-pine/10 sm:size-36 xl:size-40">
                <ProductImage src={c.image} eager sizes="(min-width: 1280px) 160px, (min-width: 640px) 144px, 128px" className="size-[88%] transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105" />
              </span>
              <span className="mt-3.5 text-base font-bold tracking-tight sm:mt-4 sm:text-lg xl:text-xl">{c.name}</span>
              <span className="font-serif text-sm italic sm:text-base">{c.tagline}</span>
            </Link>
          </CategoryItemMotion>
        ))}
      </CategoryGridMotion>
    </section>
  );
}

function FlashSale({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="flash-title">
      <FadeIn className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber/35 bg-cream px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.12em] text-pine-deep">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-amber" />
            Hot Deals
          </span>
          <h2 id="flash-title" className="mt-2.5 text-2xl font-bold tracking-tight text-pine sm:text-3xl">Flash Sale</h2>
        </div>
        <Link href="/shop" className="hidden items-center gap-1.5 text-sm font-semibold text-leaf transition-colors hover:text-pine sm:inline-flex">
          View All <Icon name="arrow" width={16} height={16} />
        </Link>
      </FadeIn>
      <ProductGrid items={products} />
      <FadeIn delay={0.1}>
        <Link href="/shop" className="mx-auto mt-10 flex h-11 w-fit items-center gap-2 rounded-full border border-pine/20 px-6 text-sm font-semibold text-pine transition-all hover:border-pine hover:bg-mint active:scale-[0.97]">
          View All Products <Icon name="arrow" width={18} height={18} />
        </Link>
      </FadeIn>
    </section>
  );
}

function Promos({ settings: site }: { settings: Settings }) {
  const both = site.bundle_percent !== null && site.offer_percent !== null;
  return (
    <section aria-label="Offers" className={`grid gap-5 ${both ? "lg:grid-cols-[5fr_7fr]" : ""}`}>
      {site.bundle_percent !== null && (
        <PromoCardMotion className="group relative flex h-full min-h-[24rem] flex-col overflow-hidden rounded-[1em] border border-pine/10 bg-linear-to-br from-cream via-[#fffdf6] to-[#f2eee1] p-6 shadow-[0_14px_38px_-24px_rgba(2,79,58,0.28)] transition-shadow duration-500 hover:shadow-[0_26px_54px_-24px_rgba(2,79,58,0.38)] sm:min-h-[26rem] sm:p-8 lg:p-9">
          {/* Decorative studio backdrop */}
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-24 size-72 rounded-full bg-amber/20 blur-3xl transition-transform duration-700 group-hover:scale-110" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 -right-12 hidden size-64 rounded-full bg-white/65 ring-1 ring-pine/5 sm:block sm:size-72" />

          <div className="relative z-10 flex flex-1 flex-col">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-pine/10 bg-white/85 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-pine shadow-xs backdrop-blur-xs">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-amber" />
              Bundles
            </span>
            <h2 className="mt-4 text-2xl font-medium leading-[1.08] tracking-[-0.03em] text-pine sm:text-3xl">
              Save up to
              <span className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="font-serif text-5xl font-normal tracking-tight text-pine sm:text-6xl">{site.bundle_percent}%</span>
                <span className="text-2xl sm:text-3xl">on bundles</span>
              </span>
            </h2>
            <p className="mt-3 max-w-[30ch] text-sm leading-relaxed text-pine/75 sm:max-w-[26ch] sm:text-[0.95rem] xl:max-w-[30ch]">
              {site.bundle_text}
            </p>

            <Link
              href="/shop/bundles"
              className={`${button.primary} group/btn mt-5 w-fit shadow-md shadow-pine/15 transition-all duration-200 hover:shadow-lg hover:shadow-pine/25 active:scale-[0.97] sm:mt-auto`}
            >
              Browse Bundles
              <Icon name="arrow" width={18} height={18} className="transition-transform duration-200 group-hover/btn:translate-x-1" />
            </Link>

            {/* Mobile inline visual flush below button (zero overlap) */}
            {site.bundle_image && (
              <div className="relative mx-auto -mb-6 mt-5 w-52 sm:hidden">
                <div aria-hidden="true" className="absolute inset-4 rounded-full bg-white/75 ring-1 ring-pine/5" />
                <ProductImage src={site.bundle_image.url} sizes="208px" className="relative w-full drop-shadow-[0_12px_20px_rgba(2,79,58,0.14)]" />
              </div>
            )}
          </div>

          {site.bundle_image && (
            <PromoParallaxVisual offset={16} className="pointer-events-none absolute -bottom-7 right-2 z-10 hidden w-60 sm:block md:right-4 md:w-64 lg:right-1 lg:w-56 xl:right-3 xl:w-72">
              <ProductImage src={site.bundle_image.url} sizes="288px" className="w-full drop-shadow-[0_18px_28px_rgba(2,79,58,0.16)] transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04]" />
            </PromoParallaxVisual>
          )}
        </PromoCardMotion>
      )}

      {site.offer_percent !== null && (
        <PromoCardMotion
          delay={0.12}
          className="group relative flex h-full min-h-[17.5rem] flex-col overflow-hidden rounded-[1.5rem] border border-leaf/15 bg-linear-to-br from-mint via-[#f5fff7] to-[#e1f6e8] p-5 shadow-[0_14px_38px_-24px_rgba(8,127,87,0.28)] transition-shadow duration-500 hover:shadow-[0_26px_54px_-24px_rgba(8,127,87,0.38)] sm:min-h-[26rem] sm:rounded-[1rem] sm:p-8 lg:p-9"
        >
          {/* Decorative botanical spotlight */}
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-0 size-80 rounded-full bg-leaf/15 blur-3xl transition-transform duration-700 group-hover:scale-110" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-16 right-4 hidden size-72 rounded-full bg-white/60 ring-1 ring-leaf/10 sm:block lg:right-2 xl:right-8 xl:size-80" />

          {/* Background product/offer image (top-aligned behind text on mobile, parallax spotlight on sm+) */}
          {site.offer_image && (
            <>
              <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 top-0 z-0 w-56 opacity-35 mix-blend-multiply sm:hidden">
                <Image
                  src={site.offer_image.url}
                  alt=""
                  fill
                  sizes="224px"
                  className="object-cover object-top"
                />
              </div>
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 bg-linear-to-r from-mint/95 via-mint/75 to-transparent sm:hidden" />
              <PromoParallaxVisual offset={14} className="pointer-events-none absolute -bottom-3 right-2 z-0 hidden w-60 mix-blend-multiply sm:block md:right-6 md:w-[16.5rem] lg:right-2 lg:w-56 xl:right-8 xl:w-[17.5rem]">
                <Image
                  src={site.offer_image.url}
                  alt=""
                  width={420}
                  height={610}
                  sizes="(min-width: 1280px) 280px, (min-width: 1024px) 224px, 264px"
                  className="w-full transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
                />
              </PromoParallaxVisual>
            </>
          )}

          <div className="relative z-10 flex flex-1 flex-col">
            {site.offer_code && (
              <ClaimButton
                code={site.offer_code}
                className="inline-flex w-fit items-center gap-2 rounded-full border border-dashed border-leaf/45 bg-white/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.08em] text-pine shadow-xs backdrop-blur-xs transition-colors hover:border-leaf hover:bg-white"
              >
                <span aria-hidden="true" className="size-1.5 rounded-full bg-leaf" />
                Code: <span className="font-bold text-leaf">{site.offer_code}</span>
              </ClaimButton>
            )}
            <h2 className="mt-3.5 flex flex-wrap items-baseline gap-x-2 text-2xl font-medium tracking-[-0.03em] text-pine sm:mt-4 sm:gap-x-2.5 sm:text-4xl">
              <span>Get</span>
              <span className="font-serif text-5xl font-normal leading-none tracking-tight text-leaf sm:text-6xl">{site.offer_percent}%</span>
              <span>off</span>
            </h2>
            <p className="mt-2.5 max-w-[26ch] text-base leading-snug text-pine/90 sm:mt-3 sm:max-w-[20ch] sm:text-2xl sm:leading-snug lg:max-w-[17ch] xl:max-w-[22ch]">
              {site.offer_text} <span className="whitespace-nowrap font-serif italic text-pine">{site.offer_note}</span>
            </p>

            <ClaimButton
              code={site.offer_code}
              className={`${button.primary} group/btn relative z-10 mt-5 w-full shadow-md shadow-pine/15 transition-all duration-200 hover:shadow-lg hover:shadow-pine/25 active:scale-[0.97] sm:mt-auto sm:w-fit`}
            >
              Claim Your Discount
              <Icon name="arrow" width={18} height={18} className="transition-transform duration-200 group-hover/btn:translate-x-1" />
            </ClaimButton>
          </div>
        </PromoCardMotion>
      )}
    </section>
  );
}

function initialsOf(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.replace(/[^a-zA-Z0-9]/g, "")[0] ?? "")
    .join("")
    .toUpperCase();
}

async function Reviews({ settings: site }: { settings: Settings }) {
  const reviews = await getTestimonials();
  if (!reviews.length) return null;
  const cards = reviews.map((r) => (
    <li
      key={r.id}
      className="group flex w-[18.5rem] shrink-0 snap-start flex-col rounded-[1.75rem] border border-white/80 bg-white p-6 text-pine shadow-[0_14px_34px_-18px_rgba(0,0,0,0.35)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_46px_-18px_rgba(0,0,0,0.48)] md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] lg:p-7"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <span aria-hidden="true" className="select-none font-serif text-5xl leading-[0.7] text-leaf/25">
          &ldquo;
        </span>
        <div className="pt-1">
          <Stars filled={5} className="size-3.5" />
        </div>
      </div>
      <blockquote className="text-pretty text-[0.95rem] leading-relaxed text-pine/90 sm:text-base lg:text-[1.0625rem] lg:leading-relaxed">
        {r.quote}
      </blockquote>
      <div className="mt-auto pt-6">
        <div className="flex items-center gap-3 border-t border-pine/10 pt-4">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-mint text-xs font-bold tracking-wide text-leaf ring-1 ring-leaf/15 transition-colors duration-300 group-hover:bg-pine group-hover:text-mint"
          >
            {initialsOf(r.name)}
          </span>
          <p className="min-w-0">
            <span className="block truncate text-sm font-bold leading-tight text-pine sm:text-[0.95rem]">{r.name}</span>
            <span className="mt-0.5 block truncate font-serif text-xs italic text-pine/65 sm:text-sm">{r.detail}</span>
          </p>
        </div>
      </div>
    </li>
  ));
  return (
    <section
      aria-labelledby="reviews-title"
      className="on-pine relative overflow-hidden rounded-[2rem] bg-linear-to-br from-pine via-[#024735] to-pine-deep px-4 py-14 text-white shadow-[0_24px_60px_-28px_rgba(1,60,44,0.55)] ring-1 ring-white/10 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
    >
      {/* Ambient botanical lighting */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-leaf/30 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -right-20 size-96 rounded-full bg-amber/12 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/25 to-transparent" />

      <FadeIn className="relative z-10 flex flex-col items-center text-center">
        <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-white/15 bg-white/10 px-4 py-2 backdrop-blur-md">
          {site.stat_images.length > 0 && (
            <div className="flex shrink-0 -space-x-2">
              {site.stat_images.slice(0, 3).map((i) => (
                <Image
                  key={i.url}
                  src={i.url}
                  alt=""
                  width={28}
                  height={28}
                  className="size-7 rounded-full border-2 border-pine object-cover"
                />
              ))}
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <Stars filled={4} className="size-4" />
            {site.stat_value !== null && (
              <span className="text-xs font-semibold tracking-wide text-white/95 sm:text-[0.8rem]">
                {site.stat_value}% Satisfaction
              </span>
            )}
          </div>
        </div>

        <h2
          id="reviews-title"
          className="mt-5 max-w-3xl text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] sm:text-4xl lg:text-[2.85rem] font-medium"
        >
          {site.reviews_title}
        </h2>
        <p className="mt-3.5 max-w-3xl text-balance text-sm leading-relaxed text-white/80 sm:text-base lg:text-lg">
          {site.reviews_text}
        </p>
      </FadeIn>

      <FadeIn delay={0.1} className="relative z-10">
        <div className="-mx-4 mt-10 sm:-mx-8 md:hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <Marquee speed={35} className="py-2" listClass="flex shrink-0 items-stretch gap-3.5 pr-3.5">
            {cards}
          </Marquee>
        </div>
        <Carousel label="Reviews" className="mt-12 hidden md:block">
          {cards}
        </Carousel>
      </FadeIn>
    </section>
  );
}

export default async function Home() {
  const [settings, categories, products] = await Promise.all([getSettings(), getCategories(), getProducts()]);
  return (
    <>
      <Hero settings={settings} />
      <div className="space-y-20 px-1 py-16 sm:px-4 lg:space-y-24 lg:py-20">
        <Categories categories={categories.filter((c) => c.image).slice(0, 6)} />
        <FlashSale products={products.filter((p) => p.flash).slice(0, 10)} />
        <Promos settings={settings} />
        <Brands />
        <BestSellers products={products.filter((p) => p.tabs.length > 0)} />
      </div>
      <Reviews settings={settings} />
    </>
  );
}
