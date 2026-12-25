const base = "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const button = {
  primary: `${base} h-12 bg-pine px-6 text-sm text-white hover:bg-pine-deep`,
  buy: `${base} bg-amber text-sm text-pine-deep hover:bg-[#fbb02d]`,
  outline: `${base} border border-pine text-sm hover:bg-pine hover:text-white`,
};
