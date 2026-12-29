/** Page names in the navigation bar. Shop opens the list of categories. */
export const mainLinks = [
  { name: "My Work", href: "/my-work" },
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export const helpLinks = [
  { name: "Contact Us", href: "/contact" },
  { name: "FAQ", href: "/faq" },
  { name: "Shipping and Returns", href: "/shipping-returns" },
  { name: "About Us", href: "/about" },
];

/** Groups shown as tabs under Best Sellers. Products can be in any number of them. */
export const productTabs = ["Top Rated", "Trending Now", "New Arrivals", "Staff Picks"] as const;

export const matches = (p: { name: string; category: { name: string } }, query: string) =>
  query.toLowerCase().split(/\s+/).filter(Boolean).every((w) => `${p.name} ${p.category.name}`.toLowerCase().includes(w));
