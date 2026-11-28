"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { writeCheckoutToken } from "@/lib/checkouts/token";

/**
 * Handles ?recover=TOKEN (and optional &discount=CODE) from abandoned-cart emails.
 * Restores the saved cart and stashes the recovery discount for checkout.
 */
export function CartRecover() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const { replaceCart, openDrawer } = useCart();
  const ran = useRef(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get("recover")?.trim();
    if (!token || ran.current) return;
    ran.current = true;

    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/checkouts/recover?token=${encodeURIComponent(token)}`);
        const data = await res.json();
        if (!res.ok) {
          if (!cancelled) setNotice(data.error ?? "Could not restore this cart.");
          return;
        }

        replaceCart(data.cart);
        writeCheckoutToken(data.token);

        const code =
          (typeof data.discountCode === "string" && data.discountCode) ||
          searchParams.get("discount")?.trim().toUpperCase() ||
          "";
        if (code) {
          try {
            sessionStorage.setItem("blu.recover.discount", code);
          } catch {
            /* ignore */
          }
        }

        if (!cancelled) {
          const label = data.discountLabel
            ? ` Cart restored with ${data.discountLabel} ready to apply.`
            : " Your cart has been restored.";
          setNotice(label.trim());
          openDrawer();
        }

        const next = new URLSearchParams(searchParams.toString());
        next.delete("recover");
        next.delete("discount");
        const qs = next.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname);
      } catch {
        if (!cancelled) setNotice("Could not restore this cart. Please try again.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [searchParams, pathname, router, replaceCart, openDrawer]);

  if (!notice) return null;

  return (
    <div className="fixed inset-x-0 top-20 z-[60] flex justify-center px-4 print:hidden">
      <div className="flex max-w-lg items-start gap-3 rounded-xl border border-[#08546C]/20 bg-white px-4 py-3 text-sm text-[#022534] shadow-lg">
        <p className="flex-1">{notice}</p>
        <button
          type="button"
          className="text-[#6d7175] hover:text-[#202223]"
          onClick={() => setNotice(null)}
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  );
}
