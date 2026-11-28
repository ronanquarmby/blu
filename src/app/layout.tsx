import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import { JsonLd } from "@/components/seo/JsonLd";
import { storeConfig } from "@/lib/config/store";
import { siteGraph } from "@/lib/seo/schema";
import "./globals.css";

/** Sitewide typeface — Manrope for all UI (soft / rounded geometric sans). */
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(storeConfig.siteUrl),
  title: {
    default: "Blu | Under-Sink Water Systems & Dehumidifiers",
    template: "%s | Blu",
  },
  description:
    "Shop Blu under-sink water systems and dehumidifiers in South Africa. Boiling, ice-cold, sparkling and ambient water, plus humidity control. Nationwide delivery.",
  applicationName: "Blu",
  authors: [{ name: "Blu", url: storeConfig.siteUrl }],
  creator: "Blu",
  category: "home appliances",
  openGraph: {
    title: "Blu | Under-Sink Water Systems & Dehumidifiers",
    description:
      "Under-sink water systems and dehumidifiers for healthier, more comfortable South African homes.",
    type: "website",
    siteName: "Blu",
    locale: "en_ZA",
    url: "/",
    images: [
      {
        url: "/assets/lifestyle/water-lifestyle-kitchen.webp",
        alt: "Blu under-sink water system in a South African kitchen",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blu | Under-Sink Water Systems & Dehumidifiers",
    description:
      "Under-sink water systems and dehumidifiers for healthier, more comfortable South African homes.",
    images: ["/assets/lifestyle/water-lifestyle-kitchen.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: { canonical: "/" },
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-ZA">
      <body className={`${manrope.variable} ${manrope.className} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <JsonLd data={siteGraph()} />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
