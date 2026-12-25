"use client";

import { useSyncExternalStore } from "react";
import type { Product, Profile, Quote } from "./types";

export type SessionUser = Omit<Profile, "role"> & { admin: boolean };

type Saved = {
  /** Product id to quantity. Names, prices and stock always come from the server. */
  cart: Record<string, number>;
  wishlist: string[];
  promo: string;
  city: string;
  /** Account this cart belongs to, or null for a guest. */
  owner: string | null;
};

type State = Saved & {
  /** False until browser storage has been read, so pages can avoid flashing an empty state. */
  ready: boolean;
  /** Undefined until the server has answered. */
  user: SessionUser | null | undefined;
  quote: Quote | null;
  quoteFailed: boolean;
  cartOpen: boolean;
  menuOpen: boolean;
  toast: { id: number; text: string } | null;
};

const KEY = "kg-pharma-store";
const MAX_QUANTITY = 99;
const initial: State = {
  cart: {}, wishlist: [], promo: "", city: "", owner: null,
  ready: false, user: undefined, quote: null, quoteFailed: false, cartOpen: false, menuOpen: false, toast: null,
};

let state = initial;
let toastTimer: ReturnType<typeof setTimeout> | undefined;
let quoteTimer: ReturnType<typeof setTimeout> | undefined;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let quoteRequest = 0;
/** Changes made before the server said who is signed in; replayed on top of their saved cart. */
const early = { cart: new Map<string, number>(), wishlist: new Map<string, boolean>() };
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  const { cart, wishlist, promo, city, owner } = state;
  try {
    localStorage.setItem(KEY, JSON.stringify({ cart, wishlist, promo, city, owner } satisfies Saved));
  } catch {
    // Storage can be unavailable (private mode); everything then lasts for the visit.
  }
  listeners.forEach((l) => l());
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const isId = (v: unknown): v is string => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);
const readCart = (v: unknown) =>
  Object.fromEntries(Object.entries(isRecord(v) ? v : {}).filter((e): e is [string, number] => isId(e[0]) && Number.isInteger(e[1]) && (e[1] as number) > 0).map(([id, n]) => [id, Math.min(n, MAX_QUANTITY)]));
const readIds = (v: unknown) => (Array.isArray(v) ? v.filter(isId) : []);

function load() {
  let saved: Record<string, unknown> = {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (isRecord(parsed)) saved = parsed;
  } catch {
    // Unreadable data: start fresh.
  }
  state = {
    ...state,
    cart: readCart(saved.cart),
    wishlist: readIds(saved.wishlist),
    promo: typeof saved.promo === "string" ? saved.promo.slice(0, 30) : "",
    city: typeof saved.city === "string" ? saved.city : "",
    owner: isId(saved.owner) ? saved.owner : null,
    ready: true,
  };
  void syncSession();
}

/** Ask the server who is signed in and bring their saved cart together with this one. */
export async function syncSession() {
  try {
    const response = await fetch("/api/session", { cache: "no-store" });
    if (!response.ok) throw new Error("Session unavailable");
    const { user, saved }: { user: SessionUser | null; saved?: { cart: unknown; wishlist: unknown } | null } = await response.json();
    if (!user) {
      // Signed out: do not leave the last person's cart on a shared device.
      set(state.owner ? { user: null, owner: null, cart: {}, wishlist: [], promo: "", quote: null } : { user: null });
    } else {
      const theirs = { cart: readCart(saved?.cart), wishlist: readIds(saved?.wishlist) };
      const guest = state.owner === null;
      const changed = early.cart.size + early.wishlist.size > 0;
      if (!guest) {
        for (const [id, n] of early.cart) {
          if (n > 0) theirs.cart[id] = n;
          else delete theirs.cart[id];
        }
        for (const [id, saved] of early.wishlist) theirs.wishlist = [...theirs.wishlist.filter((x) => x !== id), ...(saved ? [id] : [])];
      }
      if (guest) for (const [id, n] of Object.entries(state.cart)) theirs.cart[id] = Math.max(theirs.cart[id] ?? 0, n);
      set({ user, owner: user.id, cart: theirs.cart, wishlist: guest ? [...new Set([...state.wishlist, ...theirs.wishlist])] : theirs.wishlist });
      if (guest || changed) saveCart();
    }
    early.cart.clear();
    early.wishlist.clear();
  } catch {
    if (state.user === undefined) set({ user: null });
  }
  requestQuote(0);
}

function saveCart() {
  if (!state.user) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const { cart, wishlist } = state;
    void fetch("/api/cart", { method: "PUT", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cart, wishlist }) }).catch(() => {});
  }, 250);
}

export const cartItems = (cart: Saved["cart"]) => Object.entries(cart).map(([id, quantity]) => ({ id, quantity }));

export function requestQuote(delay = 150) {
  clearTimeout(quoteTimer);
  const request = ++quoteRequest;
  quoteTimer = setTimeout(async () => {
    const items = cartItems(state.cart);
    if (!items.length) return set({ quote: null, quoteFailed: false });
    try {
      const response = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, promo: state.promo }) });
      if (!response.ok) throw new Error("Quote unavailable");
      const quote: Quote = await response.json();
      if (request !== quoteRequest) return; // the cart changed again meanwhile
      const gone = quote.lines.filter((l) => l.name === null).map((l) => l.id);
      if (gone.length) return changeCart(Object.fromEntries(Object.entries(state.cart).filter(([id]) => !gone.includes(id))));
      set({ quote, quoteFailed: false });
    } catch {
      if (request === quoteRequest) set({ quoteFailed: true });
    }
  }, delay);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!state.ready) {
    load();
    listeners.forEach((l) => l());
  }
  return () => void listeners.delete(listener);
}

export const useStore = () => useSyncExternalStore(subscribe, () => state, () => initial);

export function notify(text: string) {
  clearTimeout(toastTimer);
  set({ toast: { id: Date.now(), text } });
  toastTimer = setTimeout(() => set({ toast: null }), 2600);
}

function changeCart(cart: Saved["cart"]) {
  set({ cart });
  saveCart();
  requestQuote();
}

export function setQuantity(id: string, quantity: number) {
  const cart = { ...state.cart };
  if (quantity > 0) cart[id] = Math.min(quantity, MAX_QUANTITY);
  else delete cart[id];
  if (state.user === undefined) early.cart.set(id, cart[id] ?? 0);
  changeCart(cart);
}

export function addToCart(product: Pick<Product, "id" | "name" | "stock">, quantity = 1) {
  const now = state.cart[product.id] ?? 0;
  const next = Math.min(now + quantity, product.stock);
  if (next <= now) return notify(product.stock ? `Only ${product.stock} of ${product.name} in stock` : `${product.name} is sold out`);
  setQuantity(product.id, next);
  notify(`${product.name} added to cart`);
}

/** Buy Now: make sure the item is in the cart without piling up repeats. */
export const ensureInCart = (id: string, quantity = 1) => setQuantity(id, Math.max(state.cart[id] ?? 0, quantity));

export function toggleWishlist(id: string) {
  const saved = !state.wishlist.includes(id);
  if (state.user === undefined) early.wishlist.set(id, saved);
  set({ wishlist: saved ? [...state.wishlist, id] : state.wishlist.filter((x) => x !== id) });
  saveCart();
}

export function orderPlaced() {
  set({ cart: {}, promo: "", quote: null });
  saveCart();
}

export function setPromo(promo: string) {
  set({ promo: promo.trim().toUpperCase() });
  requestQuote(0);
}

export function claimOffer(code: string) {
  setPromo(code);
  set({ cartOpen: true });
}

export const setCity = (city: string) => set({ city });
export const openCart = () => set({ cartOpen: true, menuOpen: false });
export const closeCart = () => set({ cartOpen: false });
export const openMenu = () => set({ menuOpen: true });
export const closeMenu = () => set({ menuOpen: false });
export const cartCount = (cart: Saved["cart"]) => Object.values(cart).reduce((a, b) => a + b, 0);
