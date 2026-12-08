"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { formatMoney, storeConfig } from "@/lib/config/store";
import type { Product } from "@/lib/types/product";
import { ProductCardGallery } from "@/components/commerce/ProductCardGallery";
import { VariantPicker } from "@/components/commerce/VariantPicker";

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setFine(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return fine;
}

export function ProductCard({ product }: { product: Product }) {
  const reduceMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const canLift = !reduceMotion && finePointer;
  const choices = product.variants ?? [];
  const [variantId, setVariantId] = useState(choices[0]?.id ?? "");
  const selected = choices.find((variant) => variant.id === variantId) ?? choices[0];
  const images = selected
    ? selected.images.filter(Boolean)
    : product.media.gallery.length > 0
      ? product.media.gallery
      : product.media.primary
        ? [product.media.primary]
        : [];
  const priceMinor = selected?.priceMinor ?? product.priceMinor;

  return (
    <motion.article
      className="group"
      initial="rest"
      animate="rest"
      whileHover={canLift ? "hover" : undefined}
      whileTap={canLift ? "tap" : undefined}
      variants={{
        rest: { y: 0 },
        hover: { y: -5 },
        tap: { y: -1, scale: 0.985 },
      }}
      transition={{ type: "spring", stiffness: 380, damping: 28 }}
    >
      <ProductCardGallery
        key={selected?.id ?? "default"}
        images={images}
        name={
          selected && choices.length > 1 ? `${product.name} ${selected.title}` : product.name
        }
        href={`/products/${product.slug}`}
      />
      <Link href={`/products/${product.slug}`} className="mt-4 block space-y-1">
        <p className="text-xs uppercase tracking-[0.16em] text-blu-muted">{product.family}</p>
        <h3 className="font-display text-xl text-blu-deep">{product.name}</h3>
        <p className="line-clamp-2 text-sm text-blu-muted">{product.shortDescription}</p>
        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="tabular-nums text-sm text-blu-deep">
            {priceMinor > 0
              ? `${formatMoney(priceMinor)}${storeConfig.pricesArePlaceholder ? "*" : ""}`
              : "Price to be confirmed"}
          </p>
          <motion.span
            className="inline-flex items-center gap-1 text-sm text-blu-teal"
            variants={{
              rest: { x: 0 },
              hover: { x: 3 },
              tap: { x: 1 },
            }}
          >
            View product
            <motion.span
              aria-hidden
              variants={{
                rest: { opacity: 0.55, x: 0 },
                hover: { opacity: 1, x: 2 },
                tap: { opacity: 1, x: 0 },
              }}
            >
              →
            </motion.span>
          </motion.span>
        </div>
      </Link>
      {choices.length > 1 && (
        <div className="pt-3">
          <VariantPicker variants={choices} value={selected?.id ?? ""} onChange={setVariantId} />
        </div>
      )}
    </motion.article>
  );
}
