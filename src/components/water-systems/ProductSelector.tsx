"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { TextReveal } from "@/lib/rde";
import { formatMoney, storeConfig } from "@/lib/config/store";
import { resolveMediaSrc } from "@/lib/media/resolve";
import { waterPackageDeals, type WaterPackageDeal } from "@/lib/water/packages";
import type { Product } from "@/lib/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { AddOnSelector } from "@/components/commerce/AddOnSelector";
import { QuantitySelector } from "@/components/commerce/QuantitySelector";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

const waterModes = [
  ["boiling", "Boiling"],
  ["cold", "Ice-cold"],
  ["sparkling", "Sparkling"],
  ["ambient", "Ambient"],
] as const;

function listedPrice(priceMinor: number) {
  if (priceMinor <= 0) return "Price to be confirmed";
  return `${formatMoney(priceMinor)}${storeConfig.pricesArePlaceholder ? "*" : ""}`;
}

export function ProductSelector({
  products,
  addonProducts,
  kitProducts,
}: {
  products: Product[];
  addonProducts: Product[];
  kitProducts: Product[];
}) {
  const cards = waterPackageDeals
    .map((deal) => ({
      deal,
      product: products.find((product) => product.id === deal.productId),
    }))
    .filter((card): card is { deal: WaterPackageDeal; product: Product } => Boolean(card.product));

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
              Three under-sink systems. Take the package, or build your own at the regular price.
            </p>
          </TextReveal>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5">
          {cards.map(({ deal, product }, index) => (
            <PackageCard
              key={deal.id}
              index={index}
              deal={deal}
              product={product}
              addonProducts={addonProducts}
              kitProducts={kitProducts}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function PackageCard({
  deal,
  product,
  addonProducts,
  kitProducts,
  index,
}: {
  deal: WaterPackageDeal;
  product: Product;
  addonProducts: Product[];
  kitProducts: Product[];
  index: number;
}) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const { addItem } = useCart();
  const [building, setBuilding] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [addonIds, setAddonIds] = useState<string[]>([]);

  const imageSrc = resolveMediaSrc(product.media.primary);
  const packageReady = deal.priceMinor != null && deal.priceMinor > 0;
  const systemReady = product.availability === "available" && product.priceMinor > 0;
  const canBuy = packageReady || systemReady;
  const chargeMinor = packageReady ? (deal.priceMinor ?? 0) : product.priceMinor;

  const allowedAddonIds = useMemo(
    () => new Set(product.compatibleAddons.map((addon) => addon.productId)),
    [product],
  );
  const availableAddons = useMemo(
    () => addonProducts.filter((addon) => allowedAddonIds.has(addon.id)),
    [addonProducts, allowedAddonIds],
  );
  const smartTap = availableAddons.find((addon) => addon.id === "blu-smart-faucet") ?? null;
  const filters = availableAddons.filter((addon) => addon.category === "filters");

  const buildTotal = useMemo(() => {
    const addonsTotal = availableAddons
      .filter((addon) => addonIds.includes(addon.id))
      .reduce((sum, addon) => sum + addon.priceMinor * quantity, 0);
    return product.priceMinor * quantity + addonsTotal;
  }, [product.priceMinor, availableAddons, addonIds, quantity]);

  function addPackage(checkout: boolean) {
    if (!canBuy) return;
    if (packageReady) {
      addItem({ productId: product.id, quantity: 1, bundleId: deal.id });
    } else {
      addItem({ productId: product.id, quantity: 1 });
    }
    if (checkout) router.push("/checkout");
  }

  function addBuild(checkout: boolean) {
    if (!systemReady) return;
    addItem({ productId: product.id, quantity, addonIds });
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
              Special deal
            </motion.span>
            <span className="rounded-full bg-blu-teal/10 px-3 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-blu-teal">
              Combo
            </span>
          </div>
          <h3 className="mt-3 font-display text-2xl font-semibold leading-tight tracking-[-0.02em] text-blu-deep md:text-[1.75rem]">
            {product.name}
          </h3>
          <p className="mt-2 max-w-[48ch] text-base leading-snug text-blu-muted">
            {product.shortDescription}
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {waterModes
              .filter(([key]) => product.capabilities?.[key])
              .map(([key, label]) => (
                <li
                  key={key}
                  className="rounded-full bg-[#edf3f7] px-3 py-1 text-xs font-medium text-blu-deep"
                >
                  {label}
                </li>
              ))}
          </ul>
          <ul className="mt-4 grid grid-cols-2 gap-2 xl:grid-cols-4">
            {deal.includes.map((piece) => (
              <ComboPiece
                key={piece.id}
                label={piece.label}
                products={piece.productIds
                  .map((id) => kitProducts.find((item) => item.id === id) ?? (id === product.id ? product : undefined))
                  .filter((item): item is Product => Boolean(item))}
              />
            ))}
          </ul>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 rounded-2xl bg-[#f4f8fb] p-4 lg:w-72">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-blu-teal">
            {packageReady ? "Combo price" : canBuy || product.priceMinor > 0 ? "System price" : "Package price"}
          </p>
          <p className="font-display text-3xl font-semibold tabular-nums leading-none tracking-[-0.03em] text-blu-deep">
            {canBuy
              ? listedPrice(chargeMinor)
              : product.priceMinor > 0
                ? listedPrice(product.priceMinor)
                : "Price to be confirmed"}
          </p>
          <p className="text-sm leading-snug text-blu-muted">
            {packageReady
              ? "One price for the full combo."
              : canBuy
                ? "Combo price still to be confirmed. Add to cart buys the system at its listed price."
                : product.priceMinor > 0
                  ? "Ordering opens when this system is available."
                  : "This combo opens for orders once its price is confirmed."}
          </p>
          <PrimaryButton
            size="lg"
            className="w-full cursor-pointer shadow-[0_12px_28px_rgba(8,84,108,0.32)]"
            disabled={!canBuy}
            onClick={() => addPackage(false)}
          >
            Add to cart
          </PrimaryButton>
          <PrimaryButton
            size="lg"
            variant="secondary"
            className="w-full cursor-pointer bg-white"
            disabled={!canBuy}
            onClick={() => addPackage(true)}
          >
            Buy now
          </PrimaryButton>
          <button
            type="button"
            className="cursor-pointer self-center text-sm font-medium text-blu-teal underline-offset-4 hover:underline"
            aria-expanded={building}
            onClick={() => setBuilding((open) => !open)}
          >
            {building ? "Hide build my own" : "Build my own"}
          </button>
        </div>
      </div>

      {building ? (
        <div className="mt-3 space-y-3 border-t border-blu-deep/10 pt-3">
          <p className="text-xs leading-relaxed text-blu-muted">
            Full price for each piece you add. The package discount does not apply.
          </p>
          {smartTap ? (
            <AddOnSelector
              title="Smart Tap"
              description="Optional. Charged at the tap price."
              addons={[smartTap]}
              selectedIds={addonIds}
              onChange={setAddonIds}
            />
          ) : null}
          {filters.length > 0 ? (
            <AddOnSelector
              title="RO filter"
              description="Pick one. Starter cartridges come with the filter."
              addons={filters}
              selectedIds={addonIds}
              onChange={setAddonIds}
              exclusive
            />
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <QuantitySelector value={quantity} onChange={setQuantity} />
            <p className="text-sm font-medium tabular-nums text-blu-deep">
              {product.priceMinor > 0 ? listedPrice(buildTotal) : "Price to be confirmed"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <PrimaryButton size="sm" disabled={!systemReady} onClick={() => addBuild(false)}>
              Add to cart
            </PrimaryButton>
            <PrimaryButton
              size="sm"
              variant="secondary"
              disabled={!systemReady}
              onClick={() => addBuild(true)}
            >
              Buy now
            </PrimaryButton>
          </div>
          {!systemReady ? (
            <p className="text-xs text-blu-muted">This system’s own price is still to be confirmed.</p>
          ) : null}
        </div>
      ) : null}
    </motion.article>
  );
}

function ComboPiece({ label, products }: { label: string; products: Product[] }) {
  const columns =
    products.length >= 3 ? "grid-cols-3" : products.length === 2 ? "grid-cols-2" : "grid-cols-1";

  return (
    <li className="rounded-2xl border border-blu-deep/10 bg-gradient-to-b from-white to-[#eef5f8] p-2">
      <p className="px-1 text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-blu-teal">
        {label}
      </p>
      {products.length === 0 ? (
        <p className="mt-3 px-1 pb-2 text-xs text-blu-muted">Image to follow</p>
      ) : (
        <div className={`mt-2 grid gap-1.5 ${columns}`}>
          {products.map((item) => {
            const src = resolveMediaSrc(item.media.primary);
            return (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="group/kit flex min-w-0 cursor-pointer flex-col"
                aria-label={item.shortName || item.name}
              >
                <span className="relative block aspect-square overflow-hidden rounded-xl bg-gradient-to-br from-[#e7f2f6] to-white ring-1 ring-blu-deep/10 transition duration-300 group-hover/kit:-translate-y-0.5 group-hover/kit:shadow-[0_10px_20px_rgba(8,84,108,0.16)] group-hover/kit:ring-blu-teal/50">
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={src}
                      alt=""
                      className="absolute inset-0 h-full w-full object-contain p-1.5 transition duration-500 group-hover/kit:scale-110"
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center px-1 text-center text-[0.6rem] leading-tight text-blu-muted">
                      Image to follow
                    </span>
                  )}
                  <span
                    aria-hidden
                    className="absolute left-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-blu-teal text-[0.6rem] font-bold text-white shadow-sm"
                  >
                    ✓
                  </span>
                </span>
                <span className="mt-1.5 flex items-center gap-1 px-0.5 text-[0.7rem] font-semibold leading-tight text-blu-deep">
                  <span className="min-w-0 flex-1 truncate text-center">
                    {products.length > 1
                      ? (item.shortName || item.name).split(" ")[0]
                      : item.shortName || item.name}
                  </span>
                  {products.length === 1 ? (
                    <span
                      aria-hidden
                      className="text-blu-teal transition duration-300 group-hover/kit:translate-x-0.5"
                    >
                      →
                    </span>
                  ) : null}
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </li>
  );
}
