"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { CartItem } from "./CartItem";
import { CartSummary } from "./CartSummary";
import { useCart } from "./CartProvider";

const easeOut = [0.22, 1, 0.36, 1] as const;

export function CartDrawer() {
  const { drawerOpen, closeDrawer, validated, itemCount } = useCart();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);

  return (
    <AnimatePresence>
      {drawerOpen ? (
        <motion.div
          key="cart-backdrop"
          className="fixed inset-0 z-40 bg-blu-deep/40"
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.15 : 0.28, ease: easeOut }}
          onClick={closeDrawer}
          aria-hidden
        />
      ) : null}

      {drawerOpen ? (
        <motion.aside
          key="cart-panel"
          className="fixed top-4 right-0 bottom-4 z-50 flex w-full max-w-md flex-col overflow-hidden rounded-l-2xl bg-white shadow-2xl"
          initial={reduceMotion ? { opacity: 1, x: 0 } : { opacity: 0.98, x: "100%" }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0.98, x: "100%" }}
          transition={{
            duration: reduceMotion ? 0.18 : 0.42,
            ease: easeOut,
          }}
          aria-label="Shopping cart"
        >
          <motion.div
            className="flex items-center justify-between border-b border-blu-border px-5 py-4"
            initial={reduceMotion ? false : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.12, duration: 0.32, ease: easeOut }}
          >
            <motion.h2
              className="font-display text-lg"
              initial={reduceMotion ? false : { opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.18, duration: 0.3, ease: easeOut }}
            >
              Cart ({itemCount})
            </motion.h2>

            <motion.button
              type="button"
              onClick={closeDrawer}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-blu-muted hover:text-blu-deep"
              aria-label="Close cart"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.85, rotate: -45 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              whileHover={
                reduceMotion ? undefined : { scale: 1.06, backgroundColor: "rgba(2,37,52,0.05)" }
              }
              whileTap={reduceMotion ? undefined : { scale: 0.92, rotate: 90 }}
              transition={{
                delay: reduceMotion ? 0 : 0.22,
                duration: 0.35,
                ease: easeOut,
                type: "spring",
                stiffness: 420,
                damping: 28,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                />
              </svg>
            </motion.button>
          </motion.div>

          <motion.div
            className="flex-1 overflow-y-auto px-5"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.2, duration: 0.34, ease: easeOut }}
          >
            {validated.lines.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-blu-muted">Your cart is empty.</p>
                <PrimaryButton href="/shop" className="mt-6" onClick={closeDrawer}>
                  Explore products
                </PrimaryButton>
              </div>
            ) : (
              validated.lines.map((line, index) => (
                <motion.div
                  key={line.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduceMotion ? 0 : 0.22 + index * 0.05,
                    duration: 0.3,
                    ease: easeOut,
                  }}
                >
                  <CartItem line={line} />
                </motion.div>
              ))
            )}
          </motion.div>

          {validated.lines.length > 0 ? (
            <motion.div
              className="space-y-4 border-t border-blu-border px-5 py-5"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.26, duration: 0.34, ease: easeOut }}
            >
              <CartSummary cart={validated} />
              <div className="grid gap-2">
                <PrimaryButton href="/checkout" onClick={closeDrawer}>
                  Checkout
                </PrimaryButton>
                <PrimaryButton href="/cart" variant="secondary" onClick={closeDrawer}>
                  View cart
                </PrimaryButton>
              </div>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="block text-center text-sm text-blu-muted hover:text-blu-deep"
              >
                Continue shopping
              </Link>
            </motion.div>
          ) : null}
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
