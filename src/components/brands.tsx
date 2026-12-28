import Image from "next/image";
import { getBrands } from "@/lib/server/queries";
import { FadeIn } from "./motion";

export async function Brands() {
  const brands = await getBrands();
  if (!brands.length) return null;

  // Ensure each half of the infinite track easily fills wide desktop screens.
  const loop = brands.length < 8 ? [...brands, ...brands] : brands;

  const renderItem = (b: (typeof brands)[number], key: string) => (
    <li
      key={key}
      className="group grid size-24 shrink-0 place-items-center overflow-hidden rounded-full border border-pine/10 bg-cream p-1.5 shadow-[0_8px_24px_-16px_rgba(2,79,58,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:scale-[1.01] hover:border-leaf/35 hover:shadow-[0_16px_30px_-14px_rgba(2,79,58,0.36)] sm:size-28 lg:size-32 xl:size-36"
    >
      {b.image ? (
        <Image
          src={b.image}
          alt={b.name}
          width={250}
          height={250}
          sizes="(min-width: 1280px) 144px, (min-width: 1024px) 128px, (min-width: 640px) 112px, 96px"
          className="size-full rounded-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <b className="px-3 text-center text-xs font-semibold text-pine sm:text-sm">{b.name}</b>
      )}
    </li>
  );

  return (
    <FadeIn>
      <section aria-labelledby="brands-title" className="relative">
        <div className="mb-7 flex flex-col items-center text-center sm:mb-9">
          <span className="inline-flex items-center gap-2 rounded-full border border-pine/10 bg-mint px-3.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-leaf">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-leaf" />
            Our Partners
          </span>
          <h2 id="brands-title" className="mt-3 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
            Trusted Brands
          </h2>
        </div>

        <div className="marquee-wrap relative overflow-hidden rounded-[1rem]  sm:py-2">
          {/* Edge fade masks for a seamless modern look */}
          <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)] sm:[mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-4">
            <div className="marquee-rtl flex w-max items-center [--marquee-duration:22s] sm:[--marquee-duration:26s]">
              <ul className="flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 lg:gap-8 lg:pr-8">
                {loop.map((b, i) => renderItem(b, `a-${b.id}-${i}`))}
              </ul>
              <ul aria-hidden="true" className="flex shrink-0 items-center gap-4 pr-4 sm:gap-6 sm:pr-6 lg:gap-8 lg:pr-8">
                {loop.map((b, i) => renderItem(b, `b-${b.id}-${i}`))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </FadeIn>
  );
}
