import type { Metadata, Viewport } from "next";
import { Noto_Nastaliq_Urdu, Red_Hat_Display, Red_Hat_Text } from "next/font/google";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/ui/json-ld";
import { site } from "@/data/site";
import "@/styles/globals.css";

const display = Red_Hat_Display({ subsets: ["latin"], variable: "--font-red-hat-display", display: "swap" });
const text = Red_Hat_Text({ subsets: ["latin"], variable: "--font-red-hat-text", display: "swap" });
const nastaliq = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: "700", variable: "--font-nastaliq", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, type: "website", locale: "en_PK" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#0f0f11" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${text.variable} ${nastaliq.variable}`}>
      <body>
        <a href="#main" className="sr-only z-50 bg-white px-5 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
        {children}
        <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: site.name, alternateName: site.urduName, url: site.url, logo: `${site.url}/logo/phirsay-logo-original.jpg`, slogan: site.tagline }} />
      </body>
    </html>
  );
}
