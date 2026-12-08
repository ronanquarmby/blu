"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { formatMoney, storeConfig } from "@/lib/config/store";
import type { Product } from "@/lib/types/product";
import { AddOnSelector } from "@/components/commerce/AddOnSelector";
import { VariantPicker } from "@/components/commerce/VariantPicker";
import { QuantitySelector } from "@/components/commerce/QuantitySelector";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { useCart } from "@/components/cart/CartProvider";

const easeOut = [0.22, 1, 0.36, 1] as const;

export function ProductPurchasePanel({
  product,
  compatibleAddons,
  variantId,
  onVariantChange,
}: {
  product: Product;
  compatibleAddons: Product[];
  variantId?: string;
  onVariantChange?: (id: string) => void;
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const choices = product.variants ?? [];
  const selected = choices.find((variant) => variant.id === variantId) ?? choices[0];
  const priceMinor = selected?.priceMinor ?? product.priceMinor;

  const total = useMemo(() => {
    const addonsTotal = compatibleAddons
      .filter((a) => addonIds.includes(a.id))
      .reduce((sum, a) => sum + a.priceMinor * quantity, 0);
    return priceMinor * quantity + addonsTotal;
  }, [priceMinor, compatibleAddons, addonIds, quantity]);

  const unpriced = priceMinor <= 0;
  const unavailable =
    unpriced || product.availability !== "available" || selected?.available === false;
  const reduceMotion = useReducedMotion();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.16em] text-blu-muted">{product.family}</p>
        <h1 className="mt-2 font-display text-3xl md:text-4xl text-blu-deep">{product.name}</h1>
        <p className="mt-4 text-blu-muted max-w-prose">{product.description}</p>
        <p className="mt-4 text-2xl tabular-nums text-blu-deep">
          {unpriced
            ? "Price to be confirmed"
            : `${formatMoney(priceMinor)}${storeConfig.pricesArePlaceholder ? "*" : ""}`}
        </p>
        {choices.length > 1 && onVariantChange && (
          <div className="mt-4">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-blu-muted">
              Choose a style
            </p>
            <VariantPicker variants={choices} value={selected?.id ?? ""} onChange={onVariantChange} />
          </div>
        )}
        <p className="mt-1 text-sm capitalize text-blu-muted">
          {product.availability.replace("-", " ")}
        </p>
      </div>

      {product.features.length > 0 && (
        <div>
          <h2 className="text-xs font-medium uppercase tracking-[0.16em] text-blu-muted">
            Features
          </h2>
          <ul className="mt-3 space-y-1">
            {product.features.map((f, index) => (
              <motion.li
                key={f.id}
                initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                transition={{
                  delay: reduceMotion ? 0 : index * 0.06,
                  duration: 0.35,
                  ease: easeOut,
                }}
              >
                <motion.div
                  className="flex cursor-default items-start gap-3 rounded-xl px-1.5 py-1.5 text-sm text-blu-deep/90"
                  initial="rest"
                  animate="rest"
                  whileHover={reduceMotion ? undefined : "hover"}
                  variants={{
                    rest: {
                      x: 0,
                      backgroundColor: "rgba(237,243,247,0)",
                      transition: { duration: 0.22, ease: easeOut },
                    },
                    hover: {
                      x: 3,
                      backgroundColor: "rgba(237,243,247,0.85)",
                      transition: { duration: 0.28, ease: easeOut },
                    },
                  }}
                >
                  <motion.span
                    className="relative mt-1.5 inline-flex h-4 w-4 shrink-0 items-center justify-center"
                    aria-hidden
                    variants={{
                      rest: {
                        scale: 1,
                        transition: { duration: 0.22, ease: easeOut },
                      },
                      hover: {
                        scale: 1.08,
                        transition: { duration: 0.28, ease: easeOut },
                      },
                    }}
                  >
                    <motion.span
                      className="absolute inset-0 rounded-full border border-blu-teal/35"
                      variants={{
                        rest: {
                          scale: 1,
                          opacity: 0,
                          transition: { duration: 0.22, ease: easeOut },
                        },
                        hover: {
                          scale: 1.35,
                          opacity: 0.45,
                          transition: { duration: 0.28, ease: easeOut },
                        },
                      }}
                    />
                    <motion.span
                      className="relative inline-flex h-4 w-4 items-center justify-center rounded-full bg-blu-teal/15 text-blu-teal"
                      initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        delay: reduceMotion ? 0 : 0.08 + index * 0.06,
                        type: "spring",
                        stiffness: 420,
                        damping: 22,
                      }}
                    >
                      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                        <motion.path
                          d="M2.5 6.2 4.8 8.5 9.5 3.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={reduceMotion ? false : { pathLength: 0 }}
                          whileInView={{ pathLength: 1 }}
                          viewport={{ once: true }}
                          transition={{
                            delay: reduceMotion ? 0 : 0.16 + index * 0.06,
                            duration: 0.4,
                            ease: easeOut,
                          }}
                        />
                      </svg>
                    </motion.span>
                  </motion.span>
                  <motion.span
                    className="pt-0.5 leading-snug"
                    variants={{
                      rest: {
                        color: "rgba(2,37,52,0.9)",
                        transition: { duration: 0.22, ease: easeOut },
                      },
                      hover: {
                        color: "rgb(2,37,52)",
                        transition: { duration: 0.28, ease: easeOut },
                      },
                    }}
                  >
                    {f.label}
                  </motion.span>
                </motion.div>
              </motion.li>
            ))}
          </ul>
        </div>
      )}

      {compatibleAddons.length > 0 && (
        <AddOnSelector
          addons={compatibleAddons}
          selectedIds={addonIds}
          onChange={setAddonIds}
        />
      )}

      <div className="flex flex-wrap items-center gap-4">
        <QuantitySelector value={quantity} onChange={setQuantity} />
        <p className="text-sm text-blu-muted tabular-nums">
          Configuration total: {unpriced ? "Price to be confirmed" : formatMoney(total)}
        </p>
      </div>

      <div className="sticky bottom-3 z-10 flex flex-col gap-2 rounded-[var(--rde-radius)] bg-blu-grey/95 p-3 backdrop-blur md:static md:bg-transparent md:p-0 md:backdrop-blur-none sm:flex-row">
        <PrimaryButton
          disabled={unavailable}
          onClick={() =>
            addItem({ productId: product.id, variantId: selected?.id, quantity, addonIds })
          }
        >
          Add to cart
        </PrimaryButton>
        <PrimaryButton
          variant="secondary"
          disabled={unavailable}
          onClick={() => {
            addItem({ productId: product.id, variantId: selected?.id, quantity, addonIds });
            router.push("/checkout");
          }}
        >
          Buy now
        </PrimaryButton>
      </div>
    </div>
  );
}
