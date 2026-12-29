import { productTabs } from "./links";

type Base = { name: string; label: string; hint?: string; required?: boolean; wide?: boolean };
export type Field = Base &
  (
    | { type: "text" | "textarea" | "slug" | "code"; max: number }
    | { type: "number"; min: number; max: number }
    | { type: "money"; min?: number }
    | { type: "date" }
    | { type: "boolean" }
    | { type: "image" }
    | { type: "images"; max: number }
    | { type: "lines"; max: number }
    | { type: "choices"; options: readonly string[] }
    | { type: "category" }
  );

export type Column = { name: string; label: string; as?: "image" | "money" | "boolean" | "category" | "percent" | "stock" };

export type Resource = {
  table: string;
  title: string;
  one: string;
  intro: string;
  fields: Field[];
  columns: Column[];
  /** Column the search box looks in. */
  search: string;
  /** Fixed lists can be edited but not added to or removed from. */
  fixed?: boolean;
  tag: "catalog" | "content" | null;
};

const position: Field = { name: "position", label: "Order in lists", type: "number", min: 0, max: 9999, required: true, hint: "Lower numbers come first" };
const active = (hint: string): Field => ({ name: "active", label: "Visible", type: "boolean", hint });

/** Every simple list in the dashboard. Add a field here and it appears in the form and is checked on save. */
export const resources: Record<string, Resource> = {
  products: {
    table: "products", title: "Products", one: "product", intro: "Prices, stock, pictures and descriptions.", search: "name", tag: "catalog",
    columns: [{ name: "images", label: "Picture", as: "image" }, { name: "name", label: "Name" }, { name: "category_id", label: "Category", as: "category" }, { name: "price", label: "Price", as: "money" }, { name: "stock", label: "Stock", as: "stock" }, { name: "active", label: "Visible", as: "boolean" }],
    fields: [
      { name: "name", label: "Name", type: "text", max: 150, required: true, wide: true },
      { name: "category_id", label: "Category", type: "category", required: true },
      { name: "slug", label: "Web address", type: "slug", max: 100, hint: "Leave empty to make one from the name" },
      { name: "price", label: "Price (₹)", type: "money", min: 1, required: true },
      { name: "was", label: "Price before discount (₹)", type: "money", min: 1, hint: "Shows a sale badge. Leave empty for no discount" },
      { name: "stock", label: "Stock", type: "number", min: 0, max: 1_000_000, required: true, hint: "Goes down with each order" },
      position,
      { name: "images", label: "Pictures", type: "images", max: 8, wide: true, hint: "The first one is the main picture. Square pictures look best" },
      { name: "about", label: "Description", type: "textarea", max: 5000, wide: true },
      { name: "points", label: "Key points", type: "lines", max: 12, wide: true, hint: "One on each line" },
      { name: "size", label: "Pack size", type: "text", max: 200 },
      { name: "directions", label: "How to use", type: "textarea", max: 2000, wide: true },
      { name: "tabs", label: "Show under Best Sellers in", type: "choices", options: productTabs, wide: true },
      { name: "flash", label: "Flash Sale", type: "boolean", hint: "Show in the Flash Sale row on the home page" },
      active("Customers can see and buy it"),
    ],
  },
  categories: {
    table: "categories", title: "Categories", one: "category", intro: "The first six with a picture appear on the home page.", search: "name", tag: "catalog",
    columns: [{ name: "image", label: "Picture", as: "image" }, { name: "name", label: "Name" }, { name: "tagline", label: "Tagline" }, { name: "active", label: "Visible", as: "boolean" }],
    fields: [
      { name: "name", label: "Name", type: "text", max: 80, required: true },
      { name: "slug", label: "Web address", type: "slug", max: 80, hint: "Leave empty to make one from the name" },
      { name: "tagline", label: "Tagline", type: "text", max: 120 },
      position,
      { name: "image", label: "Picture", type: "image", wide: true },
      active("Hiding a category also hides its products"),
    ],
  },
  promos: {
    table: "promo_codes", title: "Promo Codes", one: "promo code", intro: "Discounts customers can enter in the cart.", search: "code", tag: null,
    columns: [{ name: "code", label: "Code" }, { name: "percent", label: "Discount", as: "percent" }, { name: "used", label: "Times used" }, { name: "active", label: "Active", as: "boolean" }],
    fields: [
      { name: "code", label: "Code", type: "code", max: 30, required: true, hint: "Letters, numbers, - and _" },
      { name: "percent", label: "Discount (%)", type: "number", min: 1, max: 100, required: true },
      { name: "min_subtotal", label: "Minimum order (₹)", type: "money", min: 0, required: true },
      { name: "max_uses", label: "Total uses allowed", type: "number", min: 1, max: 1_000_000, hint: "Leave empty for no limit" },
      { name: "expires_at", label: "Last day", type: "date", hint: "Leave empty to keep it running" },
      { name: "first_order_only", label: "First order only", type: "boolean", hint: "Checked by account and phone number" },
      { name: "active", label: "Active", type: "boolean", hint: "Customers can use it" },
    ],
  },
  brands: {
    table: "brands", title: "Brands", one: "brand", intro: "The Trusted Brands row on the home page.", search: "name", tag: "content",
    columns: [{ name: "image", label: "Logo", as: "image" }, { name: "name", label: "Name" }, { name: "active", label: "Visible", as: "boolean" }],
    fields: [{ name: "name", label: "Name", type: "text", max: 80, required: true }, position, { name: "image", label: "Logo", type: "image", wide: true, hint: "Shown in a circle. A square logo works best" }, active("Show on the home page")],
  },
  testimonials: {
    table: "testimonials", title: "Home Page Reviews", one: "review", intro: "Quotes in the green reviews section. Use real customers' words, with their permission.", search: "name", tag: "content",
    columns: [{ name: "name", label: "Name" }, { name: "quote", label: "Quote" }, { name: "active", label: "Visible", as: "boolean" }],
    fields: [{ name: "name", label: "Customer name", type: "text", max: 80, required: true }, { name: "detail", label: "Line under the name", type: "text", max: 120 }, { name: "quote", label: "Quote", type: "textarea", max: 600, required: true, wide: true }, position, active("Show on the home page")],
  },
  faqs: {
    table: "faqs", title: "FAQ", one: "question", intro: "Questions with the same topic are grouped together.", search: "question", tag: "content",
    columns: [{ name: "question", label: "Question" }, { name: "topic", label: "Topic" }, { name: "active", label: "Visible", as: "boolean" }],
    fields: [{ name: "topic", label: "Topic", type: "text", max: 80, required: true }, position, { name: "question", label: "Question", type: "text", max: 200, required: true, wide: true }, { name: "answer", label: "Answer", type: "textarea", max: 3000, required: true, wide: true }, active("Show on the FAQ page")],
  },
  pages: {
    table: "pages", title: "Pages", one: "page", intro: "About, shipping, privacy and terms.", search: "title", tag: "content", fixed: true,
    columns: [{ name: "title", label: "Title" }, { name: "intro", label: "Introduction" }],
    fields: [{ name: "title", label: "Title", type: "text", max: 120, required: true, wide: true }, { name: "intro", label: "Introduction", type: "textarea", max: 400, wide: true }, { name: "body", label: "Text", type: "textarea", max: 30_000, wide: true, required: true, hint: "Start a line with ## for a heading. Leave an empty line between paragraphs" }, { name: "image", label: "Picture", type: "image", wide: true, hint: "Used on the About page" }],
  },
};

export type Group = { title: string; fields: Field[] };

export const settingsGroups: Group[] = [
  {
    title: "Contact details",
    fields: [
      { name: "phone", label: "Phone", type: "text", max: 30, required: true, hint: "Used by the floating call button" },
      { name: "whatsapp", label: "WhatsApp number", type: "text", max: 30, required: true, hint: "With country code" },
      { name: "whatsapp_message", label: "Message WhatsApp opens with", type: "text", max: 300, wide: true },
      { name: "email", label: "Email", type: "text", max: 200, required: true },
      { name: "hours", label: "Opening hours", type: "text", max: 120 },
      { name: "address", label: "Address", type: "text", max: 300, wide: true },
    ],
  },
  {
    title: "Delivery",
    fields: [
      { name: "shipping_fee", label: "Delivery fee (₹)", type: "money", min: 0, required: true },
      { name: "free_over", label: "Free delivery over (₹)", type: "money", min: 0, required: true },
      { name: "cities", label: "Cities you deliver to", type: "lines", max: 200, required: true, wide: true, hint: "One on each line" },
      { name: "upi_id", label: "Prepaid UPI ID (for Consumer Portal)", type: "text", max: 120, hint: "Shown on checkout when Consumer Portal users place prepaid orders" },
      { name: "payment_note", label: "Prepaid payment instructions", type: "text", max: 300, wide: true, hint: "Optional instructions shown above the UTR / reference input" },
    ],
  },
  {
    title: "Top of the home page",
    fields: [
      { name: "announcement", label: "Announcement bar", type: "text", max: 250, wide: true, hint: "Leave empty to hide it" },
      { name: "announcement_speed", label: "Announcement scroll speed (seconds)", type: "number", min: 10, max: 90, hint: "Higher = slower smooth scroll (default 42s)" },
      { name: "hero_title", label: "Headline", type: "text", max: 120, required: true, wide: true },
      { name: "hero_text", label: "Text", type: "textarea", max: 400, wide: true },
      { name: "hero_button", label: "Button", type: "text", max: 40, required: true },
      { name: "stat_value", label: "Satisfaction figure (%)", type: "number", min: 0, max: 100, hint: "Leave empty to hide the card" },
      { name: "stat_text", label: "Text under the figure", type: "text", max: 120, wide: true },
      { name: "hero_image", label: "Main picture", type: "image" },
      { name: "stat_images", label: "Small round pictures", type: "images", max: 4 },
    ],
  },
  {
    title: "Offer cards",
    fields: [
      { name: "bundle_percent", label: "Bundle card discount (%)", type: "number", min: 1, max: 100, hint: "Leave empty to hide the card" },
      { name: "bundle_text", label: "Bundle card text", type: "text", max: 200 },
      { name: "bundle_image", label: "Bundle card picture", type: "image", wide: true },
      { name: "offer_percent", label: "First order card discount (%)", type: "number", min: 1, max: 100, hint: "Leave empty to hide the card. Match it to the promo code" },
      { name: "offer_code", label: "Promo code it applies", type: "code", max: 30, hint: "Must exist under Promo Codes" },
      { name: "offer_text", label: "First order card text", type: "text", max: 200 },
      { name: "offer_note", label: "End of that text, in italics", type: "text", max: 60 },
      { name: "offer_image", label: "First order card picture", type: "image", wide: true },
    ],
  },
  {
    title: "Reviews section and safety note",
    fields: [
      { name: "reviews_title", label: "Reviews headline", type: "text", max: 120, required: true, wide: true },
      { name: "reviews_text", label: "Reviews text", type: "text", max: 300, wide: true },
      { name: "disclaimer", label: "Safety note", type: "textarea", max: 600, wide: true, hint: "Shown in the footer and on every product" },
    ],
  },
];
export const settingsFields = settingsGroups.flatMap((g) => g.fields);

export type Value = string | number | boolean | string[] | { url: string; fileId: string } | { url: string; fileId: string }[] | null;
export type Values = Record<string, Value>;
