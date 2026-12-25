import Image from "next/image";
import { getBrands } from "@/lib/server/queries";
import { Marquee } from "./marquee";

export async function Brands() {
  const brands = await getBrands();
  if (!brands.length) return null;
  const items = brands.map((b) => (
    <li key={b.id} className="grid size-28 shrink-0 place-items-center overflow-hidden rounded-full bg-cream md:size-[6.25rem] lg:size-28 xl:size-36">
      {b.image ? <Image src={b.image} alt={b.name} width={288} height={288} sizes="144px" className="size-full object-contain" /> : <b className="px-3 text-center text-sm">{b.name}</b>}
    </li>
  ));
  return (
    <section aria-labelledby="brands-title">
      <h2 id="brands-title" className="mb-7 text-center text-xl font-bold tracking-tight">Trusted Brands</h2>
      <Marquee speed={40} className="-mx-4 sm:-mx-9 md:hidden" listClass="flex shrink-0 gap-3 pr-3">{items}</Marquee>
      <ul className="hidden flex-wrap justify-center gap-4 md:flex lg:justify-between lg:px-10">{items}</ul>
    </section>
  );
}
