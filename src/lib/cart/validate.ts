import { products as seedProducts } from "@/lib/data/catalogue-seed";
import { waterPackageById } from "@/lib/water/packages";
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

    const choice = line.variantId
      ? product.variants?.find((item) => item.id === line.variantId)
      : undefined;
    if (choice && !choice.available) continue;

    if (line.bundleId) {
      const deal = waterPackageById(line.bundleId);
      if (!deal || deal.productId !== product.id || deal.priceMinor == null) continue;
      lines.push({
        id: line.id,
        productId: product.id,
        variantId: choice?.id ?? line.variantId,
        bundleId: deal.id,
        quantity,
        addons: [],
        unitPriceMinor: deal.priceMinor,
        addonsTotalMinor: 0,
        lineTotalMinor: deal.priceMinor * quantity,
        productName: `${product.name} package`,
        productSlug: product.slug,
        sku: choice?.sku ?? product.sku,
        variantTitle: "Package",
        imageUrl: choice?.images[0] ?? product.media.primary,
        availability: product.availability,
      });
      continue;
    }

    const unitPriceMinor = choice?.priceMinor ?? product.priceMinor;
    const lineTotalMinor = unitPriceMinor * quantity + addonsTotalMinor;
    const variantTitle =
      choice && product.variants && product.variants.length > 1 ? choice.title : undefined;

    lines.push({
      id: line.id,
      productId: product.id,
      variantId: choice?.id ?? line.variantId,
      quantity,
      addons,
      unitPriceMinor,
      addonsTotalMinor,
      lineTotalMinor,
      productName: variantTitle ? `${product.name} — ${variantTitle}` : product.name,
      productSlug: product.slug,
      sku: choice?.sku ?? product.sku,
      variantTitle,
      imageUrl: choice?.images[0] ?? product.media.primary,
      availability: choice && !choice.available ? "unavailable" : product.availability,
    });
  }

  return {
    lines,
    subtotalMinor: lines.reduce((sum, line) => sum + line.lineTotalMinor, 0),
    currency: "ZAR",
  };
}

export function createLineId(
  productId: string,
  addonIds: string[],
  variantId?: string,
  bundleId?: string,
) {
  const variant = variantId || "default";
  const addons = [...addonIds].sort().join("-") || "base";
  if (!bundleId) return `${productId}__${variant}__${addons}`;
  return `${productId}__${variant}__pkg-${bundleId}__${addons}`;
}

export function upsertLine(
  cart: CartState,
  input: {
    productId: string;
    variantId?: string;
    bundleId?: string;
    quantity: number;
    addons?: { productId: string; quantity: number }[];
  },
): CartState {
  const addons = input.bundleId ? [] : (input.addons ?? []).filter((a) => a.quantity > 0);
  const id = createLineId(
    input.productId,
    addons.map((a) => a.productId),
    input.variantId,
    input.bundleId,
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
        variantId: input.variantId,
        bundleId: input.bundleId,
        quantity,
        addons: addons.map((a) => ({ ...a, quantity })),
      },
    ];
  }

  return { lines, updatedAt: new Date().toISOString() };
}
