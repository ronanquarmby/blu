"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { TextReveal } from "@/lib/rde";
import { formatMoney, storeConfig } from "@/lib/config/store";
import { resolveMediaSrc } from "@/lib/media/resolve";
import type { Product } from "@/lib/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { QuantitySelector } from "@/components/commerce/QuantitySelector";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

function listedPrice(priceMinor: number) {
  if (priceMinor <= 0) return "Price to be confirmed";
  return `${formatMoney(priceMinor)}${storeConfig.pricesArePlaceholder ? "*" : ""}`;
}

export function FilterOffer({ product }: { product: Product | null }) {
  if (!product) {
    return (
      <section id="choose" className="scroll-mt-28 bg-[#F4F7FA] py-16">
        <div className="blu-container-wide">
          <p className="text-blu-muted">The Blu 600G filter will appear here once it is listed.</p>
        </div>
      </section>
    );
  }

  return (
    <section id="choose" className="scroll-mt-28 bg-[#F4F7FA] py-16 md:py-24">
      <div className="blu-container-wide">
        <div className="max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              The filter
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-3 font-display text-[clamp(1.85rem,4vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              Blu 600G. One under-sink filter.
            </h2>
          </TextReveal>
          <TextReveal delay={0.1}>
            <p className="mt-4 max-w-[48ch] text-base text-blu-muted md:text-lg">
              High-output reverse osmosis with PPC, RO and T33 stages, an installation kit, and
              starter cartridges included.
            </p>
          </TextReveal>
        </div>
        <div className="mt-8">
          <OfferCard product={product} />
        </div>
      </div>
    </section>
  );
}

function OfferCard({ product }: { product: Product }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const imageSrc = resolveMediaSrc(product.media.primary);
  const canBuy = product.availability === "available" && product.priceMinor > 0;
  const specs = product.specs.filter((spec) => !spec.pending).slice(0, 4);

  function buy(checkout: boolean) {
    if (!canBuy) return;
    addItem({ productId: product.id, quantity });
    if (checkout) router.push("/checkout");
  }

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ type: "spring", stiffness: 320, damping: 28 }}
      className="group relative overflow-hidden rounded-3xl border border-blu-deep/10 bg-white p-5 shadow-[0_16px_40px_rgba(2,37,52,0.06)] sm:p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-blu-teal/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
        <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#e7f2f6] to-[#f7fbfd] lg:h-52 lg:w-64">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageSrc}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-blu-muted">
              Image to follow
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#f4b942] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#022534]">
              600G
            </span>
            <span className="rounded-full bg-blu-teal/10 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-blu-teal">
              Starter cartridges included
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold tracking-[-0.02em] text-blu-deep md:text-[1.75rem]">
            {product.name}
          </h3>
          <p className="mt-2 max-w-[48ch] text-base leading-snug text-blu-muted">
            {product.shortDescription}
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {product.features.map((feature) => (
              <li
                key={feature.id}
                className="rounded-full bg-[#edf3f7] px-3 py-1 text-xs font-medium text-blu-deep"
              >
                {feature.label}
              </li>
            ))}
          </ul>
          {specs.length > 0 ? (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {specs.map((spec) => (
                <li key={spec.label} className="text-sm font-medium text-blu-deep">
                  <span className="text-blu-muted">{spec.label}: </span>
                  {spec.value}
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 rounded-2xl bg-[#f4f8fb] p-4 lg:w-72">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-blu-teal">
            Price
          </p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none tracking-[-0.03em] text-blu-deep">
            {listedPrice(product.priceMinor)}
          </p>
          <p className="text-sm leading-snug text-blu-muted">
            {canBuy
              ? "Listed price for the 600G, with starter cartridges."
              : "This filter opens for orders once it is available."}
          </p>
          <div className="flex items-center justify-between gap-3">
            <QuantitySelector value={quantity} onChange={setQuantity} />
            <p className="text-sm font-medium tabular-nums text-blu-deep">
              {canBuy ? listedPrice(product.priceMinor * quantity) : "—"}
            </p>
          </div>
          <PrimaryButton
            size="lg"
            className="w-full cursor-pointer shadow-[0_12px_28px_rgba(8,84,108,0.32)]"
            disabled={!canBuy}
            onClick={() => buy(false)}
          >
            Add to cart
          </PrimaryButton>
          <PrimaryButton
            size="lg"
            variant="secondary"
            className="w-full cursor-pointer bg-white"
            disabled={!canBuy}
            onClick={() => buy(true)}
          >
            Buy now
          </PrimaryButton>
        </div>
      </div>
    </motion.article>
  );
}
