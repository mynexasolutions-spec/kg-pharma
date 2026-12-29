export type StoredImage = { url: string; fileId: string };

export type Category = { id: string; slug: string; name: string; tagline: string; image: string | null };

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: { slug: string; name: string };
  price: number;
  was: number | null;
  stock: number;
  flash: boolean;
  tabs: string[];
  image: string | null;
  rating: number | null;
  ratingCount: number;
};

export type ProductDetails = Product & { about: string; size: string; directions: string; points: string[]; images: string[] };

export type Profile = {
  id: string;
  email: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  note: string;
  shop_name: string;
  shop_owner_name: string;
  clinic_name: string;
  doctor_name: string;
  licence_no_1: string;
  licence_no_2: string;
  gst_number: string;
  licence_photo: StoredImage | null;
  shop_photo: StoredImage | null;
  account_type: "shop" | "doctor" | "consumer";
  consumer_approved: boolean;
  role: "customer" | "admin";
};

export type QuoteLine = { id: string; slug: string | null; name: string | null; price: number | null; image: string | null; quantity: number; available: number };
export type Quote = {
  lines: QuoteLine[];
  ok: boolean;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  freeOver: number;
  promo: string | null;
  promoPercent: number | null;
  promoError: string | null;
};

export type Settings = {
  phone: string; whatsapp: string; whatsapp_message: string; email: string; address: string; hours: string;
  cities: string[]; shipping_fee: number; free_over: number; announcement: string; announcement_speed?: number | null;
  hero_title: string; hero_text: string; hero_button: string; hero_image: StoredImage | null;
  stat_value: number | null; stat_text: string; stat_images: StoredImage[];
  bundle_percent: number | null; bundle_text: string; bundle_image: StoredImage | null;
  offer_percent: number | null; offer_text: string; offer_note: string; offer_code: string; offer_image: StoredImage | null;
  reviews_title: string; reviews_text: string; disclaimer: string;
  upi_id?: string; payment_note?: string;
};

export const orderStatuses = ["received", "packed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof orderStatuses)[number];
export const statusLabels: Record<OrderStatus, string> = { received: "Received", packed: "Packed", shipped: "On its way", delivered: "Delivered", cancelled: "Cancelled" };

export type Order = {
  id: string; number: string; token: string; status: OrderStatus; paid: boolean;
  payment_method: "cod" | "prepaid"; payment_ref: string; order_source: "store" | "consumer"; created_at: string;
  name: string; phone: string; email: string; street: string; city: string; note: string;
  subtotal: number; discount: number; shipping: number; total: number; promo_code: string | null; user_id: string | null;
  order_items: { id: string; slug: string; name: string; image: string | null; price: number; quantity: number }[];
  order_events: { status: OrderStatus; created_at: string }[];
};

/** What an action reports back to its form. */
export type Result = { error?: string; message?: string; /** Where to go next */ url?: string };

export const myWorkStatuses = ["pending", "approved", "dispatched", "rejected"] as const;
export type MyWorkStatus = (typeof myWorkStatuses)[number];
export const myWorkStatusLabels: Record<MyWorkStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  dispatched: "Dispatched",
  rejected: "Rejected",
};

export type CourierPartner = {
  id: string;
  name: string;
  phone: string;
  tracking_url: string;
  active: boolean;
  created_at: string;
};

export type MyWorkRequest = {
  id: string;
  name: string;
  phone: string;
  address: string;
  medicine_note: string;
  status: MyWorkStatus;
  courier_partner_id: string | null;
  courier_name: string;
  tracking_no: string;
  admin_note: string;
  approved_at: string | null;
  created_at: string;
};
