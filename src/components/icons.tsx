import type { SVGProps } from "react";

const paths = {
  menu: "M4 7h16M4 12h16M4 17h10",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0",
  mail: "M4 6h16v12H4zm0 .5 8 6.5 8-6.5",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3.5 2",
  phone: "M6.5 3.5h3l1.5 4.5-2.200 1.600a12 12 0 0 0 5.600 5.600l1.600-2.200 4.5 1.5v3a2 2 0 0 1-2.200 2A16.5 16.5 0 0 1 4.5 5.700a2 2 0 0 1 2-2.200Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  chevron: "m6 9 6 6 6-6",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5",
  pin: "M12 21s7-6.200 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  basket: "M3 10h18l-1.800 9.200a1 1 0 0 1-1 .8H5.800a1 1 0 0 1-1-.8L3 10Zm4 0 4-6m6 6-4-6M9 13.5v3m3-3v3m3-3v3",
  heart: "M12 20s-8-4.800-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.200 12 20 12 20Z",
  close: "M6 6l12 12M18 6 6 18",
  plus: "M12 6v12M6 12h12",
  minus: "M6 12h12",
  check: "m5 12.5 4.5 4.5L19 7.5",
};

export function Icon({ name, ...props }: { name: keyof typeof paths } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}

const star = "M10 1.600l2.600 5.300 5.800.8-4.200 4.100 1 5.800-5.200-2.700-5.200 2.700 1-5.800L1.600 7.700l5.800-.8L10 1.600Z";

export function Stars({ filled = 5, className = "size-3.5" }: { filled?: number; className?: string }) {
  return (
    <span className="flex gap-0.5 text-amber" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} viewBox="0 0 20 20" className={className} fill={i < filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.2"><path d={star} /></svg>
      ))}
    </span>
  );
}

export function Rating({ rating, count, className }: { rating: number | null; count: number; className?: string }) {
  if (rating === null) return <span className="text-sm">No reviews yet</span>;
  return (
    <span className="flex items-center gap-2 text-sm">
      <Stars filled={Math.round(rating)} className={className} />
      <span><span className="sr-only">Rated </span>{rating.toFixed(1)}<span className="sr-only"> out of 5</span>{count > 0 && ` (${count})`}</span>
    </span>
  );
}

export function Logo({ className = "", nameClass }: { className?: string; nameClass?: string }) {
  return (
    <span className={`flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl ${className}`}>
      <svg viewBox="0 0 40 24" className="h-5 w-auto sm:h-6" aria-hidden="true">
        <path d="M8 3h6a4 4 0 0 1 3.700 5.5l-4 10A4 4 0 0 1 10 21H5a4 4 0 0 1-3.700-5.5l3-10A4 4 0 0 1 8 3Z" fill="currentColor" />
        <path d="M32 3h-6a4 4 0 0 0-3.700 5.5l4 10A4 4 0 0 0 30 21h5a4 4 0 0 0 3.700-5.5l-3-10A4 4 0 0 0 32 3Z" fill="#2fd191" />
      </svg>
      <span className={nameClass}>KG Pharma</span>
    </span>
  );
}
