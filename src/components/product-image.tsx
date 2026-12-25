import Image from "next/image";

/** Square product or category picture from ImageKit. */
export function ProductImage({ src, alt = "", sizes, eager = false, className = "" }: { src: string | null; alt?: string; sizes: string; eager?: boolean; className?: string }) {
  if (!src) return <span className={`grid aspect-square place-items-center text-xs ${className}`}>No image</span>;
  return <Image src={src} alt={alt} width={1000} height={1000} sizes={sizes} loading={eager ? "eager" : "lazy"} className={`aspect-square object-contain ${className}`} />;
}
