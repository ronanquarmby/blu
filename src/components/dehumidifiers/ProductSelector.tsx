"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TextReveal } from "@/lib/rde";
import { formatMoney, storeConfig } from "@/lib/config/store";
import { resolveMediaSrc } from "@/lib/media/resolve";
import type { Product } from "@/lib/types/product";
import { useCart } from "@/components/cart/CartProvider";
import { QuantitySelector } from "@/components/commerce/QuantitySelector";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

function bestFor(product: Product) {
  return product.id.includes("50")
    ? "Larger spaces"
    : "Everyday living spaces";
}

function capacityLabel(product: Product) {
  const fromSpec = product.specs.find((s) => s.label === "Capacity" && !s.pending)?.value;
  return fromSpec ?? product.shortName;
}

export function ProductSelector({ products }: { products: Product[] }) {
  const router = useRouter();
  const { addItem, openDrawer } = useCart();
  const [selectedId, setSelectedId] = useState(products[0]?.id ?? "");
  const [quantity, setQuantity] = useState(1);

  const selected = products.find((p) => p.id === selectedId) ?? products[0];
  const imageSrc = selected ? resolveMediaSrc(selected.media.primary) : null;
  const unavailable = selected?.availability !== "available";

  const total = useMemo(() => {
    if (!selected) return 0;
    return selected.priceMinor * quantity;
  }, [selected, quantity]);

  if (!selected) return null;

  return (
    <section id="choose" className="scroll-mt-28 bg-[#F4F7FA] py-20 md:py-28">
      <div className="blu-container-wide">
        <div className="max-w-2xl">
          <TextReveal>
            <p className="text-[0.68rem] font-medium uppercase tracking-[0.24em] text-blu-teal">
              Product selection
            </p>
          </TextReveal>
          <TextReveal delay={0.06}>
            <h2 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-blu-deep">
              Find your perfect Blu.
            </h2>
          </TextReveal>
          <TextReveal delay={0.1}>
            <p className="mt-5 max-w-[42ch] text-base text-blu-muted md:text-lg">
              Two thoughtfully designed dehumidifiers. One fresher everyday environment.
            </p>
          </TextReveal>
        </div>

        <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-2 lg:gap-6">
          <div className="flex min-w-0 flex-col gap-5">
            <div
              role="radiogroup"
              aria-label="Choose your Blu dehumidifier"
              className="grid flex-1 gap-4"
            >
              {products.map((product) => {
                const selectedCard = product.id === selected.id;
                const cardSrc = resolveMediaSrc(product.media.primary);
                return (
                  <button
                    key={product.id}
                    type="button"
                    role="radio"
                    aria-checked={selectedCard}
                    className={`flex cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border p-3 text-left transition-colors sm:gap-4 sm:p-4 ${
                      selectedCard
                        ? "border-blu-deep bg-white shadow-sm"
                        : "border-blu-deep/10 bg-white/70 hover:border-blu-deep/30"
                    }`}
                    onClick={() => setSelectedId(product.id)}
                  >
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#edf3f7] sm:h-20 sm:w-20">
                      {cardSrc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cardSrc}
                          alt={product.name}
                          className="absolute inset-0 h-full w-full object-contain p-2"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center px-2 text-center">
                          <p className="font-display text-sm leading-tight text-blu-deep">
                            {product.shortName}
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-base font-semibold leading-snug text-blu-deep sm:text-lg">
                          {product.name}
                        </h3>
                        <span
                          className={`mt-1 inline-flex h-5 w-5 shrink-0 rounded-full border ${
                            selectedCard ? "border-blu-deep bg-blu-deep" : "border-blu-deep/30"
                          }`}
                          aria-hidden
                        />
                      </div>
                      <p className="mt-0.5 text-sm tabular-nums text-blu-deep sm:text-base">
                        {formatMoney(product.priceMinor)}
                        {storeConfig.pricesArePlaceholder ? "*" : ""}
                      </p>
                      <ul className="mt-2 flex flex-wrap gap-1">
                        {product.features.map((f) => (
                          <li
                            key={f.id}
                            className="rounded-full bg-[#edf3f7] px-2.5 py-1 text-xs text-blu-deep"
                          >
                            {f.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="overflow-x-auto rounded-2xl border border-blu-deep/10 bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[#edf3f7] text-blu-deep">
                  <tr>
                    <th className="px-4 py-3 font-medium">Compare</th>
                    {products.map((p) => (
                      <th key={p.id} className="px-4 py-3 font-medium">
                        {p.shortName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="text-blu-muted">
                  <tr className="border-t border-blu-deep/10">
                    <td className="px-4 py-2.5 text-blu-deep">Capacity</td>
                    {products.map((p) => (
                      <td key={`${p.id}-cap`} className="px-4 py-2.5">
                        {capacityLabel(p)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-blu-deep/10">
                    <td className="px-4 py-2.5 text-blu-deep">Best for</td>
                    {products.map((p) => (
                      <td key={`${p.id}-best`} className="px-4 py-2.5">
                        {bestFor(p)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-blu-deep/10">
                    <td className="px-4 py-2.5 text-blu-deep">Form</td>
                    {products.map((p) => (
                      <td key={`${p.id}-form`} className="px-4 py-2.5">
                        Portable
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-blu-deep/10">
                    <td className="px-4 py-2.5 text-blu-deep">Noise</td>
                    {products.map((p) => (
                      <td key={`${p.id}-noise`} className="px-4 py-2.5">
                        To be confirmed
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-blu-deep/10">
                    <td className="px-4 py-2.5 text-blu-deep">Dimensions</td>
                    {products.map((p) => (
                      <td key={`${p.id}-dim`} className="px-4 py-2.5">
                        To be confirmed
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex h-full flex-col rounded-2xl border border-blu-deep/10 bg-white p-5 sm:p-6">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-[#edf3f7] sm:h-36 sm:w-36">
                {imageSrc ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imageSrc}
                    alt={selected.name}
                    className="absolute inset-0 h-full w-full object-contain p-2.5"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center px-2 text-center text-xs text-blu-muted">
                    Pending
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-[0.16em] text-blu-muted">
                  {selected.sku}
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold leading-snug text-blu-deep sm:text-2xl">
                  {selected.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-blu-muted sm:text-base">
                  {selected.shortDescription}
                </p>
                <p className="mt-3 text-lg tabular-nums text-blu-deep sm:text-xl">
                  {formatMoney(selected.priceMinor)}
                  {storeConfig.pricesArePlaceholder ? "*" : ""}
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {selected.specs
                .filter((s) => !s.pending)
                .slice(0, 4)
                .map((spec) => (
                  <span
                    key={spec.label}
                    className="rounded-full bg-[#edf3f7] px-3 py-1 text-xs text-blu-deep sm:text-sm"
                  >
                    <span className="text-blu-muted">{spec.label}: </span>
                    {spec.value}
                  </span>
                ))}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-blu-muted sm:text-base">
              {selected.description}
            </p>

            <div className="mt-auto space-y-3 border-t border-blu-deep/10 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <QuantitySelector value={quantity} onChange={setQuantity} />
                <p className="text-base font-medium tabular-nums text-blu-deep">
                  Total {formatMoney(total)}
                  {storeConfig.pricesArePlaceholder ? "*" : ""}
                </p>
              </div>
              {storeConfig.pricesArePlaceholder ? (
                <p className="text-xs text-blu-muted">
                  * Draft placeholder pricing pending confirmation.
                </p>
              ) : null}
              <div className="grid grid-cols-2 gap-3">
                <PrimaryButton
                  disabled={unavailable}
                  onClick={() => {
                    addItem({ productId: selected.id, quantity });
                    openDrawer();
                  }}
                >
                  Add to cart
                </PrimaryButton>
                <PrimaryButton
                  variant="secondary"
                  disabled={unavailable}
                  onClick={() => {
                    addItem({ productId: selected.id, quantity });
                    router.push("/checkout");
                  }}
                >
                  Buy now
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
