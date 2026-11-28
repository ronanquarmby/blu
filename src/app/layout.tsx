import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import { storeConfig } from "@/lib/config/store";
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
    default: "Blu — Better Living. By Blu.",
    template: "%s · Blu",
  },
  description: storeConfig.brand.tagline,
  openGraph: {
    title: "Blu — Better Living. By Blu.",
    description: storeConfig.brand.tagline,
    type: "website",
    siteName: "Blu",
  },
  robots: {
    index: true,
    follow: true,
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
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
