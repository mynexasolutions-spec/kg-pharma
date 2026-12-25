import type { Metadata } from "next";
import { DM_Sans, Lora } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"], style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: { default: "KG Pharma | Health essentials at your doorstep", template: "%s | KG Pharma" },
  description: "Vitamins, supplements, skin, baby and personal care delivered to your door.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${dmSans.variable} ${lora.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
