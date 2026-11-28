import { products as seedProducts } from "@/lib/data/catalogue-seed";
import type { Product } from "@/lib/types/product";
import type { CartLine, CartState, ValidatedCart, ValidatedCartLine } from "./types";

function lookupProduct(id: string, catalogue?: Product[]) {
  if (catalogue?.length) {
    return catalogue.find((p) => p.id === id) ?? null;
  }
  // Client fallback until /api/catalogue hydrates
  return seedProducts.find((p) => p.id === id) ?? null;
}

/** Server-trusted pricing — never trust client-sent amounts. */
export function validateCart(cart: CartState, catalogue?: Product[]): ValidatedCart {
  const lines: ValidatedCartLine[] = [];

  for (const line of cart.lines) {
    const product = lookupProduct(line.productId, catalogue);
    if (!product || product.availability === "unavailable") continue;
    if (line.quantity < 1) continue;

    const quantity = Math.min(Math.floor(line.quantity), 20);
    const allowedAddonIds = new Set(product.compatibleAddons.map((a) => a.productId));

    let addonsTotalMinor = 0;
    const addons = [];

    for (const addon of line.addons ?? []) {
      if (!allowedAddonIds.has(addon.productId)) continue;
      const addonProduct = lookupProduct(addon.productId, catalogue);
      if (!addonProduct || addonProduct.availability === "unavailable") continue;
      const addonQty = Math.min(Math.max(Math.floor(addon.quantity), 0), quantity);
      if (addonQty < 1) continue;
      addons.push({ productId: addon.productId, quantity: addonQty });
      addonsTotalMinor += addonProduct.priceMinor * addonQty;
    }

    const unitPriceMinor = product.priceMinor;
    const lineTotalMinor = unitPriceMinor * quantity + addonsTotalMinor;

    lines.push({
      id: line.id,
      productId: product.id,
      quantity,
      addons,
      unitPriceMinor,
      addonsTotalMinor,
      lineTotalMinor,
      productName: product.name,
      productSlug: product.slug,
      availability: product.availability,
    });
  }

  return {
    lines,
    subtotalMinor: lines.reduce((sum, line) => sum + line.lineTotalMinor, 0),
    currency: "ZAR",
  };
}

export function createLineId(productId: string, addonIds: string[]) {
  return `${productId}__${[...addonIds].sort().join("-") || "base"}`;
}

export function upsertLine(
  cart: CartState,
  input: {
    productId: string;
    quantity: number;
    addons?: { productId: string; quantity: number }[];
  },
): CartState {
  const addons = (input.addons ?? []).filter((a) => a.quantity > 0);
  const id = createLineId(
    input.productId,
    addons.map((a) => a.productId),
  );
  const existing = cart.lines.find((l) => l.id === id);
  let lines: CartLine[];

  if (existing) {
    lines = cart.lines.map((l) => {
      if (l.id !== id) return l;
      const quantity = Math.min(l.quantity + input.quantity, 20);
      // Prefer newly chosen add-ons; keep quantities aligned with the line qty
      const nextAddons = (addons.length > 0 ? addons : l.addons).map((a) => ({
        ...a,
        quantity,
      }));
      return { ...l, quantity, addons: nextAddons };
    });
  } else {
    const quantity = Math.min(Math.max(input.quantity, 1), 20);
    lines = [
      ...cart.lines,
      {
        id,
        productId: input.productId,
        quantity,
        addons: addons.map((a) => ({ ...a, quantity })),
      },
    ];
  }

  return { lines, updatedAt: new Date().toISOString() };
}
