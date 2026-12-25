import Image from "next/image";
import { Suspense, type ReactNode } from "react";
import { getSettings } from "@/lib/server/queries";
import { Loading } from "./cart-parts";
import { Icon } from "./icons";

const reasons = ["Check out faster with saved details", "Follow every order to your door", "Keep your cart and wishlist on any device"];

/** Sign-in style pages: one card on the green panel, with a photo beside the form on larger screens. */
export async function AuthPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  const { hero_image: photo } = await getSettings();
  return (
    <div className="rounded-b-[2rem] bg-pine px-3 pb-3 pt-4 sm:px-8 sm:pb-12 sm:pt-6 lg:pt-14">
      <div className={`mx-auto grid overflow-hidden rounded-3xl bg-white [--focus:var(--color-leaf)] ${photo ? "max-w-5xl lg:grid-cols-2" : "max-w-xl"}`}>
        {photo && (
          <div className="relative hidden min-h-[36rem] lg:block">
            <Image src={photo.url} alt="" fill sizes="(min-width: 1024px) 512px, 1px" className="object-cover object-[60%_30%]" />
            <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-pine-deep via-pine-deep/85 to-transparent px-8 pb-8 pt-28 text-white">
              <ul className="space-y-2.5">
                {reasons.map((r) => <li key={r} className="flex items-center gap-3"><Icon name="check" className="shrink-0" />{r}</li>)}
              </ul>
            </div>
          </div>
        )}
        <div className="flex flex-col justify-center px-5 py-9 sm:px-12 sm:py-12">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
          <p className="mb-7 mt-2">{intro}</p>
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
