import { revalidateTag, unstable_cache } from "next/cache";
import { ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Product, ProductCategory } from "@/lib/types/product";
import { mapDbProductToStorefront } from "./map";

const CATALOGUE_TAG = "catalogue";

const include = {
  variants: { orderBy: { position: "asc" as const } },
  media: { orderBy: { position: "asc" as const } },
};

export function invalidateCatalogue() {
  revalidateTag(CATALOGUE_TAG);
}

const loadActiveProducts = unstable_cache(
  async (): Promise<Product[]> => {
    const rows = await prisma.product.findMany({
      where: { status: ProductStatus.ACTIVE },
      include,
      orderBy: { title: "asc" },
    });
    return rows.map(mapDbProductToStorefront);
  },
  ["storefront-active-products-v2"],
  { revalidate: 120, tags: [CATALOGUE_TAG] },
);

const loadSalesUnits = unstable_cache(
  async (): Promise<[string, number][]> => {
    const lines = await prisma.orderLine.findMany({
      where: {
        variantId: { not: null },
        order: {
          status: { not: "CANCELLED" },
          financialStatus: { in: ["PAID", "PARTIALLY_PAID"] },
        },
      },
      select: {
        quantity: true,
        variant: {
          select: {
            productId: true,
            product: { select: { legacyId: true } },
          },
        },
      },
    });

    const units = new Map<string, number>();
    for (const line of lines) {
      if (!line.variant) continue;
      const key = line.variant.product.legacyId ?? line.variant.productId;
      units.set(key, (units.get(key) ?? 0) + line.quantity);
    }
    return [...units.entries()];
  },
  ["storefront-sales-units"],
  { revalidate: 120, tags: [CATALOGUE_TAG] },
);

export async function getAllProducts(opts?: {
  includeDrafts?: boolean;
}): Promise<Product[]> {
  if (opts?.includeDrafts) {
    const rows = await prisma.product.findMany({
      include,
      orderBy: { title: "asc" },
    });
    return rows.map(mapDbProductToStorefront);
  }
  return loadActiveProducts();
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await loadActiveProducts();
  return products.find((product) => product.slug === slug) ?? null;
}

/** Lookup by stable storefront id (legacyId) or database id. */
export async function getProductById(id: string): Promise<Product | null> {
  const products = await loadActiveProducts();
  return products.find((product) => product.id === id) ?? null;
}

export async function getProductsByCategory(
  category: ProductCategory,
): Promise<Product[]> {
  const products = await loadActiveProducts();
  return products.filter((product) => product.category === category);
}

export async function getCompatibleAddons(product: Product) {
  const products = await loadActiveProducts();
  const byId = new Map(products.map((item) => [item.id, item]));
  const results = [];
  for (const addon of product.compatibleAddons) {
    const addonProduct = byId.get(addon.productId);
    if (!addonProduct) continue;
    results.push({ ...addon, product: addonProduct });
  }
  return results;
}

export async function getSellableDevices(): Promise<Product[]> {
  const all = await getAllProducts();
  return all.filter((p) => p.category !== "taps");
}

/** Units sold per storefront product id (legacyId ?? db id), from paid/non-cancelled orders. */
export async function getProductSalesUnits(): Promise<Map<string, number>> {
  return new Map(await loadSalesUnits());
}
