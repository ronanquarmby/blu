import { ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { Product, ProductCategory } from "@/lib/types/product";
import { mapDbProductToStorefront } from "./map";

const include = {
  variants: { orderBy: { position: "asc" as const } },
  media: { orderBy: { position: "asc" as const } },
};

export async function getAllProducts(opts?: {
  includeDrafts?: boolean;
}): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: opts?.includeDrafts ? undefined : { status: ProductStatus.ACTIVE },
    include,
    orderBy: { title: "asc" },
  });
  return rows.map(mapDbProductToStorefront);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const row = await prisma.product.findFirst({
    where: {
      handle: slug,
      status: ProductStatus.ACTIVE,
    },
    include,
  });
  return row ? mapDbProductToStorefront(row) : null;
}

/** Lookup by stable storefront id (legacyId) or database id. */
export async function getProductById(id: string): Promise<Product | null> {
  const row = await prisma.product.findFirst({
    where: {
      OR: [{ legacyId: id }, { id }],
      status: ProductStatus.ACTIVE,
    },
    include,
  });
  return row ? mapDbProductToStorefront(row) : null;
}

export async function getProductsByCategory(
  category: ProductCategory,
): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: { category, status: ProductStatus.ACTIVE },
    include,
    orderBy: { title: "asc" },
  });
  return rows.map(mapDbProductToStorefront);
}

export async function getCompatibleAddons(product: Product) {
  const results = [];
  for (const addon of product.compatibleAddons) {
    const addonProduct = await getProductById(addon.productId);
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
  return units;
}
