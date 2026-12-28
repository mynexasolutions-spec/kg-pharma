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
export async function AuthPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const { hero_image: photo } = await getSettings();
  return (
    <div className="relative overflow-hidden rounded-b-[1.75rem] bg-linear-to-br from-pine via-[#024735] to-pine-deep px-3 pb-5 pt-4 sm:rounded-b-[2rem] sm:px-8 sm:pb-12 sm:pt-7 lg:py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-leaf/25 blur-3xl" />
      <FadeIn
        className={`relative z-10 mx-auto grid overflow-hidden rounded-[1.75rem] border border-white/15 bg-white shadow-[0_28px_70px_-20px_rgba(1,60,44,0.48)] [--focus:var(--color-leaf)] ${
          photo ? "max-w-5xl lg:grid-cols-12" : "max-w-lg"
        }`}
      >
        {photo && (
          <div className="relative hidden min-h-[38rem] lg:col-span-6 lg:block">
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
        <div className={`flex flex-col justify-center px-4 py-7 sm:px-10 sm:py-10 ${photo ? "lg:col-span-6" : ""}`}>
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
