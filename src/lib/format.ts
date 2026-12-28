export const TIME_ZONE = "Asia/Dhaka";

/** Amounts are stored in paise. Whole rupees show without ".00". */
export const money = (paise: number) => (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: paise % 100 ? 2 : 0, maximumFractionDigits: 2 });
export const discountOf = (p: { price: number; was: number | null }) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);
export const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: TIME_ZONE });
export const formatDateTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: TIME_ZONE });
export const digits = (s: string) => s.replace(/\D/g, "");

/** Only paths on this site, never "//other-site" or full URLs. */
export const safePath = (path: string | null | undefined, fallback: string) => (path && /^\/(?![/\\])/.test(path) && !/[\r\n\t]/.test(path) ? path : fallback);

export type Section = { heading: string; paragraphs: string[] };

/** Page text: "## " starts a section and a blank line starts a paragraph. */
export function parseSections(body: string): Section[] {
  const sections: Section[] = [];
  for (const block of body.replace(/\r/g, "").split(/\n(?=## )/)) {
    const heading = /^## (.*)/.exec(block)?.[1].trim() ?? "";
    const paragraphs = block.replace(/^## .*\n?/, "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    if (heading || paragraphs.length) sections.push({ heading, paragraphs });
  }
  return sections;
}
