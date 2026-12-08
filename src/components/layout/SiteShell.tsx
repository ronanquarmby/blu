"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartCheckoutSync } from "@/components/cart/CartCheckoutSync";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartRecover } from "@/components/cart/CartRecover";
import { ChatWidget } from "@/components/chat/ChatWidget";
import { SiteAnalytics } from "@/components/analytics/SiteAnalytics";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CursorMarkProvider, ProductCursor } from "@/components/cursor/ProductCursor";

export function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");
  const overlayRoutes = ["/", "/water-systems", "/dehumidifiers", "/filters"];
  const isOverlay = overlayRoutes.some(
    (route) => pathname === route || (route !== "/" && pathname?.startsWith(`${route}/`)),
  );
  // Light marketing pages (shop, about, etc.) always use dark chrome.
  const headerTone = isOverlay ? "overlay" : "solid";

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <CartProvider>
      <CursorMarkProvider>
        <CartCheckoutSync />
        <SiteAnalytics />
        <Suspense fallback={null}>
          <CartRecover />
        </Suspense>
        <div className="flex min-h-dvh flex-col">
          <SiteHeader tone={headerTone} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </div>
        <CartDrawer />
        <ChatWidget />
        <Suspense fallback={null}>
          <ProductCursor />
        </Suspense>
      </CursorMarkProvider>
    </CartProvider>
  );
}
