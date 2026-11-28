"use client";

import { useEffect, useRef } from "react";
import { useCart } from "@/components/cart/CartProvider";
import {
  clearCheckoutToken,
  readCheckoutToken,
  writeCheckoutToken,
} from "@/lib/checkouts/token";

/**
 * Keeps a DB Checkout row in sync for signed-in shoppers with items in cart.
 * That is how abandoned carts become visible in admin.
 */
export function CartCheckoutSync() {
  const { cart, validated } = useCart();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPayload = useRef("");

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);

    if (validated.lines.length === 0) {
      return;
    }

    timer.current = setTimeout(async () => {
      try {
        const me = await fetch("/api/auth/me");
        if (!me.ok) return;
        const data = await me.json();
        if (!data?.customer?.email) return;

        const payloadKey = JSON.stringify({
          lines: cart.lines,
          email: data.customer.email,
        });
        if (payloadKey === lastPayload.current) return;

        const res = await fetch("/api/checkouts/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            token: readCheckoutToken(),
            email: data.customer.email,
            cart,
          }),
        });
        if (!res.ok) return;
        const synced = await res.json();
        if (synced.checkout?.token) {
          writeCheckoutToken(synced.checkout.token);
          lastPayload.current = payloadKey;
        }
      } catch {
        /* non-blocking */
      }
    }, 1200);

    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [cart, validated.lines.length]);

  useEffect(() => {
    if (validated.lines.length === 0) {
      // Keep token until order completes so recovery still works after clearing;
      // only clear when we explicitly complete checkout.
    }
  }, [validated.lines.length]);

  return null;
}

export function completeLocalCheckoutTracking() {
  clearCheckoutToken();
}
