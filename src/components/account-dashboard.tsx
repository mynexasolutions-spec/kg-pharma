"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { signOut, updateAccountPassword } from "@/lib/actions/account";
import { cancelOrder } from "@/lib/actions/shop";
import { formatDate, money } from "@/lib/format";
import { addToCart, cartCount, notify, openCart, syncSession, useStore } from "@/lib/store";
import { orderStatuses, statusLabels, type OrderStatus, type Product, type Profile } from "@/lib/types";
import { button } from "@/lib/ui";
import { useSubmit } from "@/lib/use-submit";
import { EmptyState } from "./cart-parts";
import { ProfileForm } from "./customer-forms";
import { PasswordField } from "./field";
import { FormMessage } from "./form-message";
import { Icon } from "./icons";
import { ProductGrid } from "./product-card";
import { ProductImage } from "./product-image";

export type AccountOrder = {
  number: string;
  status: OrderStatus;
  paid: boolean;
  payment_method: "cod" | "prepaid";
  payment_ref: string;
  order_source: "store" | "consumer";
  total: number;
  created_at: string;
  city: string;
  street: string;
  order_items: {
    product_id: string | null;
    slug: string;
    name: string;
    image: string | null;
    price: number;
    quantity: number;
  }[];
};

type TabId = "overview" | "orders" | "wishlist" | "details" | "security";
type OrderFilter = "all" | "active" | "delivered" | "cancelled";

const EASE = [0.22, 1, 0.36, 1] as const;
const primaryButton =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-pine font-semibold text-white transition-colors hover:bg-pine-deep disabled:cursor-not-allowed disabled:opacity-60";
const ACTIVE_STATUSES = new Set<OrderStatus>(["received", "packed", "shipped"]);
const PROGRESS_STEPS = orderStatuses.filter((s) => s !== "cancelled");

const statusTone: Record<OrderStatus, string> = {
  received: "bg-[#fff4de] text-[#854d0e] ring-1 ring-[#f59e0b]/25",
  packed: "bg-[#e8f0fe] text-[#1e40af] ring-1 ring-[#1e40af]/15",
  shipped: "bg-[#e0f2fe] text-[#075985] ring-1 ring-[#075985]/15",
  delivered: "bg-[#e3f9ec] text-pine ring-1 ring-leaf/25",
  cancelled: "bg-[#f1f5f9] text-[#475569] ring-1 ring-[#475569]/15",
};

const VALID_TABS = new Set<TabId>(["overview", "orders", "wishlist", "details", "security"]);

function hashToTab(hash: string): TabId | null {
  const clean = hash.replace(/^#/, "").toLowerCase() as TabId;
  return VALID_TABS.has(clean) ? clean : null;
}

function initialsOf(name: string, email: string) {
  const clean = name.trim();
  if (clean) {
    const parts = clean.split(/\s+/);
    return parts.length >= 2 ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase() : clean.slice(0, 2).toUpperCase();
  }
  return (email.trim()[0] ?? "K").toUpperCase();
}

function AccountSvg({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const tabIcons: Record<TabId, string> = {
  overview: "M4 5.5A1.5 1.5 0 0 1 5.5 4h4A1.5 1.5 0 0 1 11 5.5v4A1.5 1.5 0 0 1 9.5 11h-4A1.5 1.5 0 0 1 4 9.5v-4Zm9 0A1.5 1.5 0 0 1 14.5 4h4A1.5 1.5 0 0 1 20 5.5v4a1.5 1.5 0 0 1-1.5 1.5h-4A1.5 1.5 0 0 1 13 9.5v-4Zm-9 9A1.5 1.5 0 0 1 5.5 13h4a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 9.5 20h-4A1.5 1.5 0 0 1 4 18.5v-4Zm9 0a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-4a1.5 1.5 0 0 1-1.5-1.5v-4Z",
  orders: "M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Zm0 0 8 4.5 8-4.5M12 12v9",
  wishlist: "M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20Z",
  details: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7.5 8.5a7.5 7.5 0 0 1 15 0",
  security: "M5 11h14a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6a2 2 0 0 1 2-2Zm3 0V7.5a4 4 0 0 1 8 0V11",
};

function OrderCard({
  order,
  products,
  onCancel,
  cancelling,
}: {
  order: AccountOrder;
  products: Product[];
  onCancel: (number: string) => void;
  cancelling: boolean;
}) {
  const itemCount = order.order_items.reduce((sum, item) => sum + item.quantity, 0);
  const previewItems = order.order_items.slice(0, 2);
  const extraCount = order.order_items.length - previewItems.length;

  const handleReorder = () => {
    let added = 0;
    let skipped = 0;
    for (const line of order.order_items) {
      const match = products.find((p) => (line.product_id && p.id === line.product_id) || p.slug === line.slug);
      if (match && match.stock > 0) {
        addToCart(match, Math.min(line.quantity, match.stock));
        added += 1;
      } else {
        skipped += 1;
      }
    }
    if (added > 0) {
      notify(skipped > 0 ? `Added ${added} available ${added === 1 ? "item" : "items"} (${skipped} unavailable)` : `Added order ${order.number} items to cart`);
      openCart();
    } else {
      notify("None of the items in this order are currently in stock");
    }
  };

  return (
    <article className="rounded-2xl border border-pine/12 bg-white p-3.5 shadow-[0_2px_10px_-6px_rgba(1,60,44,0.12)] transition hover:border-leaf/35 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Link href={`/order/${order.number}`} className="text-sm font-bold tracking-tight text-pine-deep underline-offset-4 hover:text-leaf hover:underline sm:text-base">
              {order.number}
            </Link>
            <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusTone[order.status]}`}>
              {statusLabels[order.status]}
            </span>
            <span className="hidden rounded-full bg-mist px-2 py-0.5 text-[11px] font-medium text-pine/75 sm:inline-flex">
              {order.paid ? "Paid" : order.status === "cancelled" ? "Cancelled" : order.payment_method === "prepaid" ? "Prepaid" : "COD"}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-pine/65">
            {formatDate(order.created_at)} · {itemCount} {itemCount === 1 ? "item" : "items"}
            {order.city ? ` · ${order.city}` : ""}
          </p>
        </div>
        <p className="text-base font-bold tabular-nums text-pine-deep sm:text-lg">{money(order.total)}</p>
      </div>

      {previewItems.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {previewItems.map((item, idx) => (
            <Link
              key={`${item.slug}-${idx}`}
              href={`/product/${item.slug}`}
              className="flex min-w-0 flex-1 basis-[170px] items-center gap-2 rounded-xl bg-mist/85 px-2.5 py-1.5 transition hover:bg-mint"
            >
              <ProductImage src={item.image} sizes="36px" className="size-8 shrink-0 rounded-md bg-white p-0.5" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-pine-deep">{item.name}</p>
                <p className="text-[11px] text-pine/65">
                  {item.quantity} × {money(item.price)}
                </p>
              </div>
            </Link>
          ))}
          {extraCount > 0 && (
            <span className="rounded-xl bg-mist px-2.5 py-2 text-xs font-semibold text-pine/75">
              +{extraCount} more
            </span>
          )}
        </div>
      )}

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-pine/8 pt-2.5">
        <p className="hidden min-w-0 truncate text-xs text-pine/65 sm:block">
          {order.street ? `${order.street}${order.city ? `, ${order.city}` : ""}` : "Delivery details on order"}
        </p>
        <div className="flex w-full items-center gap-1.5 sm:w-auto">
          {order.status === "received" && (
            <button
              type="button"
              disabled={cancelling}
              onClick={() => onCancel(order.number)}
              className={`${button.outline} h-8.5 flex-1 border-pine/20 px-3 text-xs sm:flex-initial`}
            >
              {cancelling ? "…" : "Cancel"}
            </button>
          )}
          <button
            type="button"
            onClick={handleReorder}
            className={`${button.outline} h-8.5 flex-1 px-3 text-xs sm:flex-initial`}
          >
            Reorder
          </button>
          <Link
            href={`/order/${order.number}`}
            className={`${primaryButton} h-8.5 flex-1 px-3.5 text-xs sm:flex-initial`}
          >
            Track / View
          </Link>
        </div>
      </div>
    </article>
  );
}

export function AccountDashboard({
  user,
  orders,
  cities,
  products,
  supportPhone,
}: {
  user: Profile;
  orders: AccountOrder[];
  cities: string[];
  products: Product[];
  supportPhone: string;
}) {
  const router = useRouter();
  const { ready, wishlist, cart } = useStore();
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [orderQuery, setOrderQuery] = useState("");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
  const [cancellingNumber, setCancellingNumber] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [, startTransition] = useTransition();

  const passwordForm = useSubmit(updateAccountPassword, (r, form) => {
    if (r.message) {
      notify(r.message);
      form.reset();
    }
  });

  useEffect(() => {
    const sync = () => {
      const fromHash = hashToTab(window.location.hash);
      if (fromHash) setActiveTab(fromHash);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const selectTab = (tab: TabId) => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const nextUrl = tab === "overview" ? "/account" : `/account#${tab}`;
      window.history.replaceState(null, "", nextUrl);
    }
  };

  const activeOrders = useMemo(() => orders.filter((o) => ACTIVE_STATUSES.has(o.status)), [orders]);
  const latestActiveOrder = activeOrders[0] ?? null;
  const totalSpent = useMemo(
    () => orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + o.total, 0),
    [orders],
  );

  const wishlistProducts = useMemo(() => {
    if (!ready) return [];
    const set = new Set(wishlist);
    return products.filter((p) => set.has(p.id));
  }, [products, ready, wishlist]);

  const inStockWishlist = useMemo(() => wishlistProducts.filter((p) => p.stock > 0), [wishlistProducts]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderFilter === "active" && !ACTIVE_STATUSES.has(o.status)) return false;
      if (orderFilter === "delivered" && o.status !== "delivered") return false;
      if (orderFilter === "cancelled" && o.status !== "cancelled") return false;
      if (!q) return true;
      return (
        o.number.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.order_items.some((item) => item.name.toLowerCase().includes(q))
      );
    });
  }, [orderFilter, orderQuery, orders]);

  const handleCancelOrder = (number: string) => {
    if (!window.confirm(`Cancel order ${number}?`)) return;
    setCancellingNumber(number);
    startTransition(async () => {
      try {
        const res = await cancelOrder(number, null);
        if (res.error) notify(res.error);
        else notify(res.message ?? "Order cancelled");
        router.refresh();
      } catch {
        notify("Could not cancel order. Please try again.");
      } finally {
        setCancellingNumber(null);
      }
    });
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    await signOut();
    await syncSession();
    router.push("/");
  };

  const handleAddAllWishlist = () => {
    for (const item of inStockWishlist) addToCart(item, 1);
    notify(`Added ${inStockWishlist.length} ${inStockWishlist.length === 1 ? "item" : "items"} to your cart`);
    openCart();
  };

  const addressComplete = Boolean(user.name && user.phone && user.street && user.city);
  const bagCount = ready ? cartCount(cart) : 0;
  const savedCount = ready ? wishlistProducts.length : 0;

  const tabs: { id: TabId; label: string; mobileLabel: string; badge?: number }[] = [
    { id: "overview", label: "Overview", mobileLabel: "Overview" },
    { id: "orders", label: "Orders", mobileLabel: "Orders", badge: orders.length },
    { id: "wishlist", label: "Wishlist", mobileLabel: "Saved", badge: savedCount },
    { id: "details", label: "Profile & Address", mobileLabel: "Address" },
    { id: "security", label: "Security", mobileLabel: "Security" },
  ];

  const orderCounts: Record<OrderFilter, number> = {
    all: orders.length,
    active: activeOrders.length,
    delivered: orders.filter((o) => o.status === "delivered").length,
    cancelled: orders.filter((o) => o.status === "cancelled").length,
  };

  return (
    <div className="space-y-4 pb-8 sm:space-y-5">
      {/* Compact Top Banner joining the main green Header (saves huge vertical scroll) */}
      <section
        aria-label="Account header"
        className="on-pine relative overflow-hidden rounded-b-[1.5rem] bg-linear-to-r from-pine via-[#024735] to-pine-deep px-4 py-4 text-white sm:rounded-b-[1.75rem] sm:px-7 sm:py-5"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-leaf/25 blur-3xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-white/15 text-base font-bold tracking-tight text-white ring-1 ring-white/25 sm:size-12 sm:text-lg">
              {initialsOf(user.name, user.email)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-lg font-bold tracking-tight text-white sm:text-2xl">
                  {user.name || "My Account"}
                </h1>
                <span className="inline-flex items-center rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold text-mint">
                  {user.role === "admin" ? "Admin" : "Member"}
                </span>
              </div>
              <p className="truncate text-xs text-white/80 sm:text-sm">{user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-amber px-3.5 text-xs font-bold text-pine-deep transition hover:bg-[#fbb02d]"
              >
                Admin Panel
              </Link>
            )}
            <Link
              href="/shop"
              className="hidden h-9 items-center rounded-full border border-white/30 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20 sm:inline-flex"
            >
              Shop
            </Link>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="inline-flex h-9 items-center rounded-full border border-white/30 bg-white/10 px-3.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
            >
              {signingOut ? "Signing out…" : "Sign Out"}
            </button>
          </div>
        </div>
      </section>

      {/* Main Responsive Workspace: Left Sidebar on Desktop + Top Sticky Tabs on Mobile */}
      <div className="grid items-start gap-4 lg:grid-cols-[248px_1fr] lg:gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden rounded-3xl border border-pine/10 bg-mist/75 p-2.5 lg:sticky lg:top-24 lg:block">
          <nav aria-label="Account sections" className="grid gap-1">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => selectTab(tab.id)}
                  className={`relative flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active ? "text-white" : "text-pine/80 hover:bg-white hover:text-pine-deep"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="account-sidebar-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-2xl bg-pine shadow-xs"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <AccountSvg d={tabIcons[tab.id]} />
                    <span>{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`relative z-10 inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                        active ? "bg-white/20 text-white" : "bg-mint text-pine-deep"
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-3 border-t border-pine/10 pt-3">
            <div className="rounded-2xl bg-white p-3.5 text-xs text-pine/75">
              <p className="font-bold text-pine-deep">Need help?</p>
              <p className="mt-0.5 leading-relaxed">Questions about an order or delivery?</p>
              <div className="mt-2.5 flex flex-col gap-1.5">
                <Link href="/track-order" className="font-semibold text-leaf underline-offset-4 hover:underline">
                  Track a guest order →
                </Link>
                <Link href="/contact" className="font-semibold text-leaf underline-offset-4 hover:underline">
                  Contact support →
                </Link>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Panel */}
        <div className="min-w-0 space-y-4">
          {/* Mobile Compact Pill Tabs (Sticky right under sticky mobile navbar or top of panel) */}
          <nav aria-label="Mobile account sections" className="-mx-1 overflow-x-auto px-1 pb-0.5 lg:hidden">
            <div className="inline-flex min-w-full gap-1 rounded-2xl border border-pine/10 bg-mist p-1">
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => selectTab(tab.id)}
                    className={`relative flex flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                      active ? "text-white" : "text-pine/75 hover:bg-white/80 hover:text-pine-deep"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="account-mobile-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-pine shadow-2xs"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                      <AccountSvg d={tabIcons[tab.id]} />
                      <span>{tab.mobileLabel}</span>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span
                          className={`inline-flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-bold tabular-nums ${
                            active ? "bg-white/20 text-white" : "bg-mint text-pine-deep"
                          }`}
                        >
                          {tab.badge}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Ultra-Compact 4-Stat Strip (single row on sm+, tight 2x2 on small phones) */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
            <button
              type="button"
              onClick={() => selectTab("orders")}
              className="flex items-center justify-between rounded-2xl border border-pine/10 bg-white px-3.5 py-2.5 text-left transition hover:border-leaf/40 hover:bg-mint/40"
            >
              <div>
                <p className="text-[11px] font-medium text-pine/65">Orders</p>
                <p className="text-lg font-bold leading-tight tabular-nums text-pine-deep">{orders.length}</p>
              </div>
              <span className="rounded-full bg-mint px-2 py-0.5 text-[11px] font-semibold text-leaf">
                {activeOrders.length > 0 ? `${activeOrders.length} active` : "All"}
              </span>
            </button>

            <div className="flex items-center justify-between rounded-2xl border border-pine/10 bg-white px-3.5 py-2.5">
              <div>
                <p className="text-[11px] font-medium text-pine/65">Total Spent</p>
                <p className="text-lg font-bold leading-tight tabular-nums text-pine-deep">{money(totalSpent)}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => selectTab("wishlist")}
              className="flex items-center justify-between rounded-2xl border border-pine/10 bg-white px-3.5 py-2.5 text-left transition hover:border-leaf/40 hover:bg-mint/40"
            >
              <div>
                <p className="text-[11px] font-medium text-pine/65">Wishlist</p>
                <p className="text-lg font-bold leading-tight tabular-nums text-pine-deep">{savedCount}</p>
              </div>
              <span className="text-xs font-semibold text-leaf">→</span>
            </button>

            <button
              type="button"
              onClick={openCart}
              className="flex items-center justify-between rounded-2xl border border-pine/10 bg-white px-3.5 py-2.5 text-left transition hover:border-leaf/40 hover:bg-mint/40"
            >
              <div>
                <p className="text-[11px] font-medium text-pine/65">Cart Bag</p>
                <p className="text-lg font-bold leading-tight tabular-nums text-pine-deep">{bagCount}</p>
              </div>
              <span className="text-xs font-semibold text-leaf">Open</span>
            </button>
          </div>

          {/* Active Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="space-y-4"
              >
                {latestActiveOrder && (
                  <section
                    aria-label="Active order tracker"
                    className="rounded-2xl border border-leaf/25 bg-mint/60 p-4 sm:rounded-3xl sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-leaf ring-1 ring-leaf/20">
                          <span className="size-1.5 animate-pulse rounded-full bg-leaf" aria-hidden="true" />
                          Active
                        </span>
                        <h2 className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
                          {latestActiveOrder.number} · {statusLabels[latestActiveOrder.status]}
                        </h2>
                        <span className="text-xs text-pine/70">
                          ({money(latestActiveOrder.total)})
                        </span>
                      </div>
                      <Link href={`/order/${latestActiveOrder.number}`} className={`${primaryButton} h-8.5 px-3.5 text-xs`}>
                        Track →
                      </Link>
                    </div>

                    <ol className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-2.5">
                      {PROGRESS_STEPS.map((step, index) => {
                        const reachedIndex = PROGRESS_STEPS.indexOf(latestActiveOrder.status as (typeof PROGRESS_STEPS)[number]);
                        const done = index <= reachedIndex;
                        return (
                          <li
                            key={step}
                            className={`rounded-xl border px-2 py-1.5 text-center text-[11px] sm:flex sm:items-center sm:gap-2 sm:px-3 sm:py-2 sm:text-left sm:text-xs ${
                              done ? "border-leaf bg-white font-semibold text-pine-deep" : "border-pine/10 bg-white/50 text-pine/55"
                            }`}
                          >
                            <span
                              className={`mx-auto mb-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[10px] font-bold sm:mx-0 sm:mb-0 ${
                                done ? "bg-leaf text-white" : "bg-pine/10 text-pine/60"
                              }`}
                            >
                              {done ? "✓" : index + 1}
                            </span>
                            <span className="block truncate">{statusLabels[step]}</span>
                          </li>
                        );
                      })}
                    </ol>
                  </section>
                )}

                <div className="grid items-start gap-4 md:grid-cols-[1.35fr_1fr]">
                  {/* Recent Orders */}
                  <section aria-labelledby="overview-orders-title" className="rounded-2xl border border-pine/10 bg-white p-4 sm:rounded-3xl sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 id="overview-orders-title" className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
                        Recent orders
                      </h2>
                      {orders.length > 0 && (
                        <button
                          type="button"
                          onClick={() => selectTab("orders")}
                          className="text-xs font-semibold text-leaf underline-offset-4 hover:underline"
                        >
                          View all ({orders.length}) →
                        </button>
                      )}
                    </div>

                    {orders.length ? (
                      <ul className="mt-3 divide-y divide-pine/10">
                        {orders.slice(0, 3).map((o) => {
                          const count = o.order_items.reduce((n, l) => n + l.quantity, 0);
                          return (
                            <li key={o.number} className="py-2.5 first:pt-1 last:pb-0">
                              <Link
                                href={`/order/${o.number}`}
                                className="group flex items-center justify-between gap-2 rounded-xl px-2 py-1.5 transition hover:bg-mint/60"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <b className="text-sm font-bold text-pine-deep">{o.number}</b>
                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusTone[o.status]}`}>
                                      {statusLabels[o.status]}
                                    </span>
                                  </div>
                                  <p className="text-xs text-pine/65">
                                    {formatDate(o.created_at)} · {count} {count === 1 ? "item" : "items"}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <b className="block text-sm tabular-nums text-pine-deep">{money(o.total)}</b>
                                  <span className="text-[11px] font-semibold text-leaf group-hover:underline">View →</span>
                                </div>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <div className="mt-3">
                        <EmptyState title="No orders yet" text="Place an order to track and reorder it here." />
                      </div>
                    )}
                  </section>

                  {/* Compact Saved Address + Quick Links */}
                  <div className="space-y-4">
                    <section aria-labelledby="overview-address-title" className="rounded-2xl border border-pine/10 bg-white p-4 sm:rounded-3xl sm:p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 id="overview-address-title" className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
                          Delivery address
                        </h2>
                        <button
                          type="button"
                          onClick={() => selectTab("details")}
                          className="text-xs font-semibold text-leaf underline-offset-4 hover:underline"
                        >
                          {addressComplete ? "Edit" : "Add"} →
                        </button>
                      </div>

                      {addressComplete ? (
                        <address className="mt-3 rounded-xl bg-mist p-3 text-xs leading-relaxed text-pine-deep not-italic sm:text-sm">
                          <p className="font-bold">{user.clinic_name || user.shop_name || user.name}</p>
                          {user.account_type === "doctor" && user.clinic_name && (
                            <p className="text-pine/80">Doctor: {user.doctor_name || user.name}</p>
                          )}
                          {user.shop_name && <p className="text-pine/80">Owner: {user.shop_owner_name || user.name}</p>}
                          <p className="text-pine/80">{user.street}, {user.city}</p>
                          <p className="mt-1 text-pine/70">{user.phone}</p>
                          {(user.licence_no_1 || user.licence_no_2) && (
                            <p className="mt-1 text-xs text-pine/70">
                              Licence: {[user.licence_no_1, user.licence_no_2].filter(Boolean).join(" · ")}
                            </p>
                          )}
                          {user.gst_number && <p className="text-xs text-pine/70">GST: {user.gst_number}</p>}
                          {user.note && <p className="mt-1 text-pine/65">Note: {user.note}</p>}
                        </address>
                      ) : (
                        <div className="mt-3 rounded-xl border border-dashed border-pine/20 bg-mist/60 p-3">
                          <p className="text-xs font-semibold text-pine-deep sm:text-sm">Save address for faster checkout</p>
                          <button
                            type="button"
                            onClick={() => selectTab("details")}
                            className={`${primaryButton} mt-2.5 h-9 px-3.5 text-xs`}
                          >
                            Add Details
                          </button>
                        </div>
                      )}
                    </section>

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/shop?flash=1"
                        className="flex items-center justify-between rounded-2xl bg-pine px-3.5 py-3 text-xs font-semibold text-white transition hover:bg-pine-deep"
                      >
                        <span>Flash Deals</span>
                        <Icon name="arrow" className="size-3.5" />
                      </Link>
                      <Link
                        href="/track-order"
                        className="flex items-center justify-between rounded-2xl border border-pine/15 bg-white px-3.5 py-3 text-xs font-semibold text-pine-deep transition hover:bg-mint"
                      >
                        <span>Guest Track</span>
                        <Icon name="arrow" className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "orders" && (
              <motion.section
                key="orders"
                id="orders"
                aria-labelledby="orders-tab-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="space-y-3.5"
              >
                <div className="flex flex-col justify-between gap-2.5 rounded-2xl border border-pine/10 bg-white p-3.5 sm:flex-row sm:items-center sm:p-4">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h2 id="orders-tab-title" className="sr-only">Order history</h2>
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "active", label: "Active" },
                        { id: "delivered", label: "Delivered" },
                        { id: "cancelled", label: "Cancelled" },
                      ] as const
                    ).map((chip) => {
                      const selected = orderFilter === chip.id;
                      return (
                        <button
                          key={chip.id}
                          type="button"
                          onClick={() => setOrderFilter(chip.id)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            selected
                              ? "bg-pine text-white shadow-2xs"
                              : "bg-mist text-pine/80 hover:bg-mint hover:text-pine-deep"
                          }`}
                        >
                          <span>{chip.label}</span>
                          <span className={`tabular-nums ${selected ? "text-white/80" : "text-pine/55"}`}>({orderCounts[chip.id]})</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-pine/50" />
                    <input
                      type="search"
                      value={orderQuery}
                      onChange={(e) => setOrderQuery(e.target.value)}
                      placeholder="Search order # or item…"
                      aria-label="Search your orders"
                      className="field h-9.5 w-full rounded-xl border border-pine/20 bg-mist/60 pr-3 pl-9 text-xs text-pine-deep placeholder:text-pine/45 focus:border-pine focus:bg-white focus:outline-none sm:text-sm"
                    />
                  </div>
                </div>

                {filteredOrders.length ? (
                  <div className="grid gap-3">
                    {filteredOrders.map((order) => (
                      <OrderCard
                        key={order.number}
                        order={order}
                        products={products}
                        onCancel={handleCancelOrder}
                        cancelling={cancellingNumber === order.number}
                      />
                    ))}
                  </div>
                ) : orders.length ? (
                  <div className="rounded-2xl border border-pine/10 bg-mist p-6 text-center">
                    <h3 className="text-base font-bold text-pine-deep">No matching orders</h3>
                    <p className="mt-1 text-xs text-pine/70 sm:text-sm">Try clearing your search or switching the filter.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderQuery("");
                        setOrderFilter("all");
                      }}
                      className={`${button.outline} mt-3 h-9 px-4 text-xs`}
                    >
                      Reset Filters
                    </button>
                  </div>
                ) : (
                  <EmptyState title="No orders yet" text="When you place an order, it will appear here with live tracking." />
                )}
              </motion.section>
            )}

            {activeTab === "wishlist" && (
              <motion.section
                key="wishlist"
                id="wishlist"
                aria-labelledby="wishlist-tab-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="space-y-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-pine/10 bg-white p-3.5 sm:p-4">
                  <div>
                    <h2 id="wishlist-tab-title" className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
                      Saved wishlist ({wishlistProducts.length})
                    </h2>
                    <p className="text-xs text-pine/70">
                      {wishlistProducts.length
                        ? `${inStockWishlist.length} of ${wishlistProducts.length} in stock`
                        : "Save products you love for quick access."}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {inStockWishlist.length > 0 && (
                      <button
                        type="button"
                        onClick={handleAddAllWishlist}
                        className={`${primaryButton} h-9 px-3.5 text-xs`}
                      >
                        <Icon name="basket" className="size-3.5" />
                        <span>Add All ({inStockWishlist.length})</span>
                      </button>
                    )}
                    <Link href="/shop" className={`${button.outline} h-9 border-pine/25 px-3.5 text-xs`}>
                      Shop
                    </Link>
                  </div>
                </div>

                {wishlistProducts.length ? (
                  <ProductGrid
                    items={wishlistProducts}
                    className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"
                  />
                ) : (
                  <div className="rounded-2xl border border-leaf/15 bg-linear-to-b from-mint to-white px-5 py-8 text-center">
                    <span className="mx-auto mb-2.5 grid size-12 place-items-center rounded-full bg-white text-leaf shadow-xs ring-1 ring-pine/10">
                      <Icon name="heart" className="size-5" />
                    </span>
                    <h3 className="text-lg font-bold tracking-tight text-pine-deep">Your wishlist is empty</h3>
                    <p className="mx-auto mt-1 max-w-sm text-xs text-pine/75 sm:text-sm">
                      Tap the heart icon on any product to save it here.
                    </p>
                    <Link href="/shop" className={`${primaryButton} mt-4 h-10 px-5 text-xs sm:text-sm`}>
                      Explore Products
                    </Link>
                  </div>
                )}
              </motion.section>
            )}

            {activeTab === "details" && (
              <motion.section
                key="details"
                id="details"
                aria-labelledby="details-tab-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="grid items-start gap-4 lg:grid-cols-[1.45fr_1fr]"
              >
                <div className="rounded-2xl border border-pine/10 bg-white p-4 sm:rounded-3xl sm:p-6">
                  <h2 id="details-tab-title" className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
                    Profile & delivery address
                  </h2>
                  <p className="mt-0.5 text-xs text-pine/70">
                    Prefills your shipping info automatically at checkout.
                  </p>
                  <ProfileForm user={user} cities={cities} hideSignOut />
                </div>

                <aside className="rounded-2xl border border-pine/12 bg-linear-to-b from-mist to-white p-3.5 shadow-[0_10px_26px_-18px_rgba(1,60,44,0.2)] sm:rounded-3xl sm:p-4 lg:sticky lg:top-24">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-pine text-white" aria-hidden="true">
                        <AccountSvg d="M5 7h14l-1.2 11a1.5 1.5 0 0 1-1.5 1.3H7.7A1.5 1.5 0 0 1 6.2 18L5 7Zm3.5 0V5.5a3.5 3.5 0 0 1 7 0V7" />
                      </span>
                      <h3 className="text-sm font-bold tracking-tight text-pine-deep">
                        {user.account_type === "doctor" ? "Checkout & clinic preview" : "Checkout & shop preview"}
                      </h3>
                    </div>
                    <span className="shrink-0 rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-bold text-leaf ring-1 ring-leaf/20">
                      {user.city || cities[0] || "City"}
                    </span>
                  </div>

                  <div className="rounded-xl border border-pine/10 bg-white p-3 text-xs text-pine-deep shadow-2xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-pine-deep">
                          {user.clinic_name || user.shop_name || user.name || "Your name"}
                        </p>
                        {(user.account_type === "doctor" && user.clinic_name) || user.shop_name ? (
                          <p className="truncate text-[11px] font-medium text-pine/70">
                            {user.account_type === "doctor"
                              ? user.doctor_name || user.name
                              : user.shop_owner_name || user.name}
                          </p>
                        ) : null}
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          addressComplete ? "bg-[#e3f9ec] text-pine" : "bg-[#fff4de] text-[#854d0e]"
                        }`}
                      >
                        {addressComplete ? "Ready" : "Incomplete"}
                      </span>
                    </div>

                    <div className="mt-2.5 grid gap-1.5 border-t border-pine/8 pt-2 sm:grid-cols-[1.35fr_0.65fr] lg:grid-cols-1 xl:grid-cols-[1.3fr_0.7fr]">
                      <div className="flex min-w-0 items-start gap-1.5 text-pine/85">
                        <svg viewBox="0 0 24 24" className="mt-0.5 size-3.5 shrink-0 text-leaf" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                        </svg>
                        <span className="line-clamp-2 break-words leading-snug">
                          {user.street || "Street address not added"}
                          {user.city || cities[0] ? `, ${user.city || cities[0]}` : ""}
                        </span>
                      </div>
                      <div className="flex min-w-0 items-center gap-1.5 font-semibold text-pine-deep">
                        <Icon name="phone" className="size-3.5 shrink-0 text-leaf" />
                        <span className="truncate tabular-nums">{user.phone || "No phone"}</span>
                      </div>
                    </div>

                    {(user.licence_no_1 || user.licence_no_2 || user.gst_number || user.note) && (
                      <div className="mt-2 flex flex-wrap gap-1.5 border-t border-pine/8 pt-2">
                        {(user.licence_no_1 || user.licence_no_2) && (
                          <span className="rounded-md bg-mist px-2 py-0.5 text-[11px] font-medium text-pine">
                            Lic: {[user.licence_no_1, user.licence_no_2].filter(Boolean).join(" / ")}
                          </span>
                        )}
                        {user.gst_number && (
                          <span className="rounded-md bg-mist px-2 py-0.5 text-[11px] font-medium text-pine">
                            GST: {user.gst_number}
                          </span>
                        )}
                        {user.note && (
                          <span className="w-full truncate text-[11px] text-pine/65">
                            Note: {user.note}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <p className="mt-2 flex items-center justify-between px-0.5 text-[11px] font-medium text-pine/65">
                    <span>Delivering across {cities.length} {cities.length === 1 ? "city" : "cities"}</span>
                    <span className="text-leaf">Auto-filled at checkout</span>
                  </p>
                </aside>
              </motion.section>
            )}

            {activeTab === "security" && (
              <motion.section
                key="security"
                id="security"
                aria-labelledby="security-tab-title"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: EASE }}
                className="grid items-start gap-4 lg:grid-cols-[1.25fr_1fr]"
              >
                <div className="rounded-2xl border border-pine/10 bg-white p-4 sm:rounded-3xl sm:p-6">
                  <h2 id="security-tab-title" className="text-base font-bold tracking-tight text-pine-deep sm:text-lg">
                    Change password
                  </h2>
                  <p className="mt-0.5 text-xs text-pine/70">
                    Use at least 8 characters to keep your account protected.
                  </p>
                  <form method="post" onSubmit={passwordForm.onSubmit} className="mt-4 grid gap-3.5">
                    <PasswordField
                      label="New password"
                      name="password"
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                    />
                    <PasswordField
                      label="Confirm new password"
                      name="confirm_password"
                      required
                      minLength={8}
                      maxLength={72}
                      autoComplete="new-password"
                      placeholder="Re-enter your new password"
                    />
                    <FormMessage result={passwordForm.result} />
                    <button type="submit" disabled={passwordForm.pending} className={`${primaryButton} h-11 w-full px-6 text-sm sm:w-fit sm:px-7`}>
                      {passwordForm.pending ? "Updating…" : "Update Password"}
                    </button>
                  </form>
                </div>

                <div className="space-y-3.5">
                  <div className="rounded-2xl border border-pine/10 bg-mist p-4 sm:rounded-3xl sm:p-5">
                    <h3 className="text-sm font-bold tracking-tight text-pine-deep sm:text-base">Session & support</h3>
                    <dl className="mt-3 space-y-2 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-pine/70">Email</dt>
                        <dd className="truncate font-semibold text-pine-deep">{user.email}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <dt className="text-pine/70">Role</dt>
                        <dd className="font-semibold text-pine-deep capitalize">{user.role}</dd>
                      </div>
                    </dl>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        disabled={signingOut}
                        onClick={handleSignOut}
                        className={`${button.outline} h-10 w-full bg-white px-3 text-xs`}
                      >
                        {signingOut ? "Signing out…" : "Sign Out"}
                      </button>
                      <Link href="/contact" className={`${primaryButton} h-10 w-full px-3 text-xs`}>
                        Support
                      </Link>
                      {supportPhone && (
                        <a
                          href={`tel:${supportPhone.replace(/[^0-9+]/g, "")}`}
                          className={`${button.outline} col-span-2 h-10 w-full bg-white px-3 text-xs`}
                        >
                          <Icon name="phone" className="size-3.5" />
                          <span>Call {supportPhone}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
