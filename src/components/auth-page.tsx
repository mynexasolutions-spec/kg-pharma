import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import { getSettings } from "@/lib/server/queries";
import { Loading } from "./cart-parts";
import { Icon } from "./icons";
import { FadeIn } from "./motion";

const reasons = [
  "Check out faster with saved details",
  "Follow every order to your door",
  "Keep your cart and wishlist on any device",
];

/** Sign-in style pages: modern card on the pine panel, with a photo showcase beside the form on desktop. */
export async function AuthPage({
  title,
  intro,
  wide = false,
  showPhoto = true,
  decorativeCorners = true,
  children,
}: {
  title: string;
  intro: string;
  wide?: boolean;
  showPhoto?: boolean;
  decorativeCorners?: boolean;
  children: ReactNode;
}) {
  const { hero_image: photo } = showPhoto ? await getSettings() : { hero_image: null };
  const hasPhoto = Boolean(showPhoto && photo);
  const widthClass = hasPhoto ? (wide ? "max-w-6xl" : "max-w-5xl") : wide ? "max-w-4xl" : "max-w-lg";

  return (
    <div className={`relative overflow-hidden rounded-b-[1.75rem] bg-linear-to-br from-pine via-[#024735] to-pine-deep px-3 pb-6 pt-4 sm:rounded-b-[2rem] sm:px-8 ${wide && !hasPhoto ? "sm:pb-10 sm:pt-6 lg:py-10" : "sm:pb-12 sm:pt-7 lg:py-12"}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-leaf/25 blur-3xl" />

      {decorativeCorners && (
        <>
          {/* Top-Right decorative pharmacy & botanical SVG */}
          <svg
            viewBox="0 0 260 260"
            aria-hidden="true"
            fill="none"
            className="pointer-events-none absolute -right-8 -top-8 w-44 text-[#2fd191]/25 sm:-right-4 sm:-top-4 sm:w-64 lg:right-3 lg:top-3 lg:w-72"
          >
            <circle cx="170" cy="90" r="78" stroke="currentColor" strokeWidth="1.5" strokeDasharray="6 6" />
            <circle cx="170" cy="90" r="54" stroke="white" strokeOpacity="0.16" strokeWidth="1.5" />
            <path
              d="M158 56h24v22h22v24h-22v22h-24v-22h-22V78h22V56Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <rect
              x="64"
              y="128"
              width="58"
              height="26"
              rx="13"
              transform="rotate(-32 64 128)"
              stroke="white"
              strokeOpacity="0.22"
              strokeWidth="1.75"
            />
            <path d="M84 116l14 22" stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />
            <path
              d="M214 166c-22 2-38 18-40 40 22-2 38-18 40-40Z"
              stroke="#f59e0b"
              strokeOpacity="0.35"
              strokeWidth="1.75"
              fill="#f59e0b"
              fillOpacity="0.08"
            />
          </svg>

          {/* Bottom-Left decorative botanical & healthcare shield SVG */}
          <svg
            viewBox="0 0 260 260"
            aria-hidden="true"
            fill="none"
            className="pointer-events-none absolute -bottom-8 -left-8 w-44 text-[#2fd191]/22 sm:-bottom-4 sm:-left-4 sm:w-64 lg:bottom-3 lg:left-3 lg:w-72"
          >
            <circle cx="88" cy="172" r="76" stroke="white" strokeOpacity="0.14" strokeWidth="1.5" />
            <circle cx="88" cy="172" r="52" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 6" />
            <path
              d="M88 128 58 140v28c0 22 13 38 30 45 17-7 30-23 30-45v-28l-30-12Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
              fill="currentColor"
              fillOpacity="0.08"
            />
            <path d="m77 169 8 8 16-16" stroke="white" strokeOpacity="0.35" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M150 206c20-6 33-23 32-44-20 6-33 23-32 44Z"
              stroke="white"
              strokeOpacity="0.2"
              strokeWidth="1.75"
              fill="white"
              fillOpacity="0.05"
            />
            <path
              d="M42 96c14-14 34-16 50-6-14 14-34 16-50 6Z"
              stroke="#f59e0b"
              strokeOpacity="0.32"
              strokeWidth="1.6"
            />
          </svg>
        </>
      )}

      <FadeIn
        className={`relative z-10 mx-auto grid w-full overflow-hidden rounded-[1.75rem] border border-white/15 bg-white shadow-[0_28px_70px_-20px_rgba(1,60,44,0.48)] [--focus:var(--color-leaf)] ${widthClass} ${
          hasPhoto ? "lg:grid-cols-12" : ""
        }`}
      >
        {hasPhoto && photo && (
          <div className={`relative hidden min-h-[38rem] lg:block ${wide ? "lg:col-span-5" : "lg:col-span-6"}`}>
            <Image src={photo.url} alt="" fill sizes="(min-width: 1024px) 512px, 1px" className="object-cover object-[60%_30%]" />
            <div className="absolute inset-0 bg-linear-to-t from-pine-deep via-pine-deep/75 to-pine/20" />
            <div className="relative z-10 flex h-full flex-col justify-between p-8 text-white">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md">
                <span className="size-2 rounded-full bg-[#2fd191]" aria-hidden="true" />
                KG Pharma Member Care
              </span>
              <div>
                <p className="mb-4 font-serif text-xl italic text-white/95">
                  Daily wellness essentials, <span className="not-italic font-sans font-bold">delivered faster.</span>
                </p>
                <ul className="space-y-2.5">
                  {reasons.map((r) => (
                    <li key={r} className="flex items-center gap-3 text-sm text-white/95">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#2fd191]/20 text-[#2fd191]">
                        <Icon name="check" className="size-3.5" />
                      </span>
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
        <div className={`flex flex-col justify-center ${wide && !hasPhoto ? "px-5 py-6 sm:px-9 sm:py-8" : "px-4 py-7 sm:px-9 sm:py-10"} ${hasPhoto ? (wide ? "lg:col-span-7" : "lg:col-span-6") : ""}`}>
          <div className="mb-5 flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-mint text-leaf ring-1 ring-leaf/15" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round">
                <rect x="4" y="11" width="16" height="9" rx="2.5" />
                <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
              </svg>
            </span>
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-pine-deep sm:text-3xl">{title}</h1>
              <p className="text-xs text-pine/70 sm:text-sm">{intro}</p>
            </div>
          </div>
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </FadeIn>
    </div>
  );
}
