import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountDashboard } from "@/components/account-dashboard";
import { Loading } from "@/components/cart-parts";
import { requireUser } from "@/lib/server/auth";
import { ordersOf } from "@/lib/server/orders";
import { getProducts, getSettings } from "@/lib/server/queries";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };

async function Account() {
  const user = await requireUser("/account");
  const [orders, settings, products] = await Promise.all([ordersOf(user.id), getSettings(), getProducts()]);
  return (
    <AccountDashboard
      user={user}
      orders={orders}
      cities={settings.cities}
      products={products}
      supportPhone={settings.phone}
    />
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Account />
    </Suspense>
  );
}
