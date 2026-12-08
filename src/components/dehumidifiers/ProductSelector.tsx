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

const order = ["blu-dehumidifier-20l", "blu-dehumidifier-50l"];

function listedPrice(priceMinor: number) {
  if (priceMinor <= 0) return "Price to be confirmed";
  return `${formatMoney(priceMinor)}${storeConfig.pricesArePlaceholder ? "*" : ""}`;
}

function offerNote(product: Product) {
  return product.id.includes("50") ? "Larger spaces" : "Everyday rooms";
}

export function ProductSelector({ products }: { products: Product[] }) {
  const cards = [...products].sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));

  return (
    <section id="choose" className="scroll-mt-28 bg-[#F4F7FA] py-12 md:py-16">
      <div className="blu-container-wide">
        <div className="max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              Product selection
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-3 font-display text-[clamp(1.75rem,3.5vw,2.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              Find your perfect Blu.
            </h2>
          </TextReveal>
          <TextReveal delay={0.1}>
            <p className="mt-3 max-w-[46ch] text-sm text-blu-muted md:text-base">
              Two thoughtfully designed dehumidifiers. One fresher everyday environment.
            </p>
          </TextReveal>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5">
          {cards.map((product, index) => (
            <DehumidifierCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}

function DehumidifierCard({ product, index }: { product: Product; index: number }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const imageSrc = resolveMediaSrc(product.media.primary);
  const canBuy = product.availability === "available" && product.priceMinor > 0;
  const specs = product.specs.filter((spec) => !spec.pending).slice(0, 3);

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
      transition={{ type: "spring", stiffness: 320, damping: 28, delay: index * 0.06 }}
      className="group relative overflow-hidden rounded-3xl border border-blu-deep/10 bg-white p-5 shadow-[0_16px_40px_rgba(2,37,52,0.06)] sm:p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-blu-teal/10 blur-3xl"
      />
      {!reduceMotion ? (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 -left-1/4 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-0 group-hover:opacity-100"
          animate={{ x: ["0%", "520%"] }}
          transition={{ duration: 1.15, repeat: Infinity, repeatDelay: 2.8, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : null}

      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:gap-8">
        <div className="relative h-40 w-full shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br from-[#e7f2f6] to-[#f7fbfd] sm:h-44 lg:h-48 lg:w-60">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageSrc}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-contain p-5 transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center px-4 text-center text-sm text-blu-muted">
              Image to follow
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <motion.span
              className="inline-flex items-center rounded-full bg-[#f4b942] px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-[#022534]"
              animate={
                reduceMotion
                  ? undefined
                  : { boxShadow: ["0 0 0 0 rgba(244,185,66,0.55)", "0 0 0 8px rgba(244,185,66,0)"] }
              }
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
            >
              Special offer
            </motion.span>
            <span className="rounded-full bg-blu-teal/10 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-blu-teal">
              {offerNote(product)}
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-blu-deep md:text-[1.75rem]">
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
                <li key={spec.label} className="flex items-center gap-2 text-sm font-medium text-blu-deep">
                  <span
                    aria-hidden
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-blu-teal text-[0.7rem] text-white"
                  >
                    ✓
                  </span>
                  <span>
                    <span className="text-blu-muted">{spec.label}: </span>
                    {spec.value}
                  </span>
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
              ? "Listed price for this dehumidifier."
              : "This model opens for orders once it is available."}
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
