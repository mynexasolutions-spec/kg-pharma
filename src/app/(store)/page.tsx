import Image from "next/image";
import Link from "next/link";
import { ClaimButton } from "@/components/actions";
import { BestSellers } from "@/components/best-sellers";
import { Brands } from "@/components/brands";
import { Carousel } from "@/components/carousel";
import { Icon, Stars } from "@/components/icons";
import { Marquee } from "@/components/marquee";
import { ProductGrid } from "@/components/product-card";
import { ProductImage } from "@/components/product-image";
import { getCategories, getProducts, getSettings, getTestimonials } from "@/lib/server/queries";
import type { Category, Product, Settings } from "@/lib/types";
import { button } from "@/lib/ui";

function Hero({ settings: site }: { settings: Settings }) {
  return (
    <div className="on-pine rounded-b-[2rem] bg-pine text-white">
      <section className="grid items-center gap-10 px-4 pb-4 pt-10 sm:px-8 sm:pb-8 lg:grid-cols-2 lg:pb-12 lg:pt-8">
        <div className="sm:px-4 lg:pl-8">
          <h1 className="max-w-[8.4em] text-[2.75rem] leading-[1.08] tracking-[-0.035em] sm:text-6xl lg:text-5xl xl:text-7xl xl:leading-[1.1]">
            {site.hero_title}
          </h1>
          <p className="mt-6 max-w-[34ch] text-lg leading-relaxed text-white/90 xl:text-xl xl:leading-relaxed">
            {site.hero_text}
          </p>
          <Link href="/shop" className="mt-9 flex h-14 w-fit items-center gap-3 rounded-full bg-mint px-7 font-semibold text-pine transition-colors hover:bg-white">
            {site.hero_button} <Icon name="arrow" />
          </Link>
        </div>
        <div className="relative aspect-[10/11] w-full overflow-hidden rounded-3xl sm:aspect-[4/3] lg:aspect-[10/11] lg:max-h-[640px]">
          {site.hero_image && <Image src={site.hero_image.url} alt="" fill loading="eager" fetchPriority="high" sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover object-[60%_30%]" />}
          {site.stat_value !== null && <div className="absolute bottom-3 left-3 w-36 rounded-2xl bg-white p-3 text-pine sm:w-52 sm:rounded-3xl sm:p-4">
            <p className="text-4xl tracking-tighter sm:text-5xl">{site.stat_value}<sup className="ml-0.5 text-xl sm:text-2xl">%</sup></p>
            <div className="mt-2 flex -space-x-2.5 sm:mt-3">
              {site.stat_images.map((i) => (
                <Image key={i.url} src={i.url} alt="" width={44} height={44} className="size-9 rounded-full border-2 border-white object-cover sm:size-11" />
              ))}
            </div>
            <p className="mt-2 text-xs leading-snug sm:text-sm sm:leading-snug">{site.stat_text}</p>
          </div>}
        </div>
      </section>
    </div>
  );
}

function Categories({ categories }: { categories: Category[] }) {
  return (
    <section aria-label="Shop by category">
      <ul className="grid grid-cols-2 gap-x-2 gap-y-9 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link href={`/shop/${c.slug}`} className="group flex w-full flex-col items-center rounded-2xl text-center">
              <span className="grid size-36 place-items-center rounded-full bg-mint xl:size-40">
                <ProductImage src={c.image} sizes="160px" className="size-[88%] transition-transform duration-300 group-hover:-translate-y-1" />
              </span>
              <span className="mt-4 text-lg font-bold tracking-tight xl:text-xl">{c.name}</span>
              <span className="font-serif italic">{c.tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function FlashSale({ products }: { products: Product[] }) {
  if (!products.length) return null;
  return (
    <section aria-labelledby="flash-title">
      <h2 id="flash-title" className="mb-6 text-2xl font-bold tracking-tight sm:text-3xl">Flash Sale</h2>
      <ProductGrid items={products} />
      <Link href="/shop" className="mx-auto mt-12 flex h-11 w-fit items-center gap-2 rounded-full px-5 font-semibold hover:bg-mint">
        View All Products <Icon name="arrow" width={18} height={18} />
      </Link>
    </section>
  );
}

function Promos({ settings: site }: { settings: Settings }) {
  return (
    <section aria-label="Offers" className={`grid gap-4 ${site.bundle_percent && site.offer_percent ? "lg:grid-cols-[5fr_7fr]" : ""}`}>
      {site.bundle_percent !== null && <div className="relative flex min-h-[26rem] flex-col overflow-hidden rounded-3xl bg-linear-to-bl from-cream to-mist p-6 sm:p-8">
        <h2 className="text-3xl leading-tight tracking-tight sm:text-4xl sm:leading-tight">Save up to <br /><span className="font-serif">{site.bundle_percent}%</span> on bundles</h2>
        <p className="mt-3 max-w-[38ch]">{site.bundle_text}</p>
        {site.bundle_image && <ProductImage src={site.bundle_image.url} sizes="288px" className="pointer-events-none absolute -bottom-7 right-2 w-64 sm:w-72" />}
        <Link href="/shop/bundles" className={`${button.primary} relative mt-auto w-fit`}>Browse Bundles <Icon name="arrow" width={18} height={18} /></Link>
      </div>}
      {site.offer_percent !== null && <div className="relative isolate flex min-h-[26rem] flex-col overflow-hidden rounded-3xl bg-linear-to-bl from-mint to-mist p-6 sm:p-8">
        <h2 className="text-3xl tracking-tight sm:text-4xl">Get <span className="font-serif">{site.offer_percent}%</span> off</h2>
        <p className="mt-3 max-w-[22ch] text-xl lg:max-w-[16ch] xl:max-w-[22ch] leading-snug sm:text-2xl sm:leading-snug">{site.offer_text} <span className="whitespace-nowrap font-serif italic">{site.offer_note}</span></p>
        {/* White-backed photo: multiply lets the card colour show through */}
        {site.offer_image && <Image src={site.offer_image.url} alt="" width={420} height={610} sizes="(min-width: 640px) 300px, 190px" className="pointer-events-none absolute bottom-0 right-0 -z-10 w-44 mix-blend-multiply sm:right-6 sm:w-[17rem] lg:w-56 xl:w-[17rem]" />}
        <ClaimButton code={site.offer_code} className={`${button.primary} mt-auto w-fit`}>Claim Your Discount <Icon name="arrow" width={18} height={18} /></ClaimButton>
      </div>}
    </section>
  );
}

async function Reviews({ settings: site }: { settings: Settings }) {
  const reviews = await getTestimonials();
  if (!reviews.length) return null;
  const cards = reviews.map((r) => (
    <li key={r.id} className="flex w-[17.5rem] shrink-0 snap-start flex-col rounded-3xl bg-white p-6 text-pine md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] lg:p-7">
      <blockquote className="text-pretty text-base leading-relaxed lg:text-lg lg:leading-relaxed">{r.quote}</blockquote>
      <p className="mt-auto pt-6"><span className="block font-bold">{r.name}</span><span className="font-serif italic">{r.detail}</span></p>
    </li>
  ));
  return (
    <section aria-labelledby="reviews-title" className="on-pine overflow-hidden rounded-[2rem] bg-pine px-4 py-14 text-white sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col items-center text-center">
        <Stars filled={4} className="size-5" />
        <h2 id="reviews-title" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">{site.reviews_title}</h2>
        <p className="mt-3 max-w-[44ch] text-balance text-white/90">{site.reviews_text}</p>
      </div>
      <Marquee speed={35} className="-mx-4 mt-10 sm:-mx-8 md:hidden" listClass="flex shrink-0 gap-3 pr-3">{cards}</Marquee>
      <Carousel label="Reviews" className="mt-10 hidden md:block">{cards}</Carousel>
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
