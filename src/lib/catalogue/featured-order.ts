import type { Product } from "@/lib/types/product";

/**
 * Lower = earlier in Featured shop order.
 * Filter systems before replacement cartridges; core devices before consumables.
 */
export function featuredRank(product: Product): number {
  const family = (product.family ?? "").toLowerCase();
  const id = product.id.toLowerCase();
  const isCartridge =
    product.category === "filters" &&
    (family.includes("cartridge") || id.includes("cartridge"));

  if (product.category === "water-systems") return 10;
  if (product.category === "dehumidifiers") return 20;
  if (product.category === "filters" && !isCartridge) return 30;
  if (product.category === "taps") return 40;
  if (isCartridge) return 50;
  return 60;
}

export function compareFeatured(a: Product, b: Product): number {
  const rank = featuredRank(a) - featuredRank(b);
  if (rank !== 0) return rank;
  return a.name.localeCompare(b.name);
}
