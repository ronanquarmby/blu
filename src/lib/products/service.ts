import { Prisma, ProductStatus } from "@prisma/client";
import { prisma } from "@/lib/db";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export type ProductUpsertInput = {
  title: string;
  handle?: string;
  status?: ProductStatus;
  description?: string;
  shortDescription?: string | null;
  category?: string | null;
  family?: string | null;
  productType?: string | null;
  vendor?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  tags?: string[];
  variant?: {
    title?: string;
    sku: string;
    priceMinor: number;
    compareAtMinor?: number | null;
    availableForSale?: boolean;
    inventoryAvailable?: number;
  };
};

export async function listProducts(opts?: { q?: string; status?: ProductStatus; lean?: boolean }) {
  const where: Prisma.ProductWhereInput = {};
  if (opts?.status) where.status = opts.status;
  if (opts?.q) {
    where.OR = [
      { title: { contains: opts.q, mode: "insensitive" } },
      { handle: { contains: opts.q, mode: "insensitive" } },
      { variants: { some: { sku: { contains: opts.q, mode: "insensitive" } } } },
    ];
  }
  return prisma.product.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: opts?.lean
      ? {
          variants: {
            orderBy: { position: "asc" },
            select: {
              sku: true,
              priceMinor: true,
              inventory: { select: { available: true } },
            },
          },
          media: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
        }
      : {
          variants: { include: { inventory: true }, orderBy: { position: "asc" } },
          media: { orderBy: { position: "asc" } },
        },
  });
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      variants: { include: { inventory: { include: { location: true } } }, orderBy: { position: "asc" } },
      media: { orderBy: { position: "asc" } },
      collections: { include: { collection: true } },
    },
  });
}

export async function createProduct(input: ProductUpsertInput) {
  const handle = input.handle?.trim() || slugify(input.title);
  const location = await prisma.location.findFirst({ where: { isDefault: true } });

  return prisma.product.create({
    data: {
      title: input.title,
      handle,
      status: input.status ?? ProductStatus.DRAFT,
      description: input.description ?? "",
      shortDescription: input.shortDescription ?? undefined,
      category: input.category ?? undefined,
      family: input.family ?? undefined,
      productType: input.productType ?? undefined,
      vendor: input.vendor ?? "Blu",
      seoTitle: input.seoTitle ?? undefined,
      seoDescription: input.seoDescription ?? undefined,
      tags: input.tags ?? [],
      variants: input.variant
        ? {
            create: {
              title: input.variant.title ?? "Default",
              sku: input.variant.sku,
              priceMinor: input.variant.priceMinor,
              compareAtMinor: input.variant.compareAtMinor ?? undefined,
              availableForSale: input.variant.availableForSale ?? true,
              inventory: location
                ? {
                    create: {
                      locationId: location.id,
                      available: input.variant.inventoryAvailable ?? 0,
                    },
                  }
                : undefined,
            },
          }
        : undefined,
    },
    include: { variants: { include: { inventory: true } }, media: true },
  });
}

export async function updateProduct(id: string, input: ProductUpsertInput) {
  return prisma.product.update({
    where: { id },
    data: {
      title: input.title,
      handle: input.handle?.trim() || undefined,
      status: input.status,
      description: input.description,
      shortDescription: input.shortDescription,
      category: input.category,
      family: input.family,
      productType: input.productType,
      vendor: input.vendor,
      seoTitle: input.seoTitle,
      seoDescription: input.seoDescription,
      tags: input.tags,
    },
    include: { variants: { include: { inventory: true } }, media: true },
  });
}

export async function upsertVariant(
  productId: string,
  data: {
    id?: string;
    title: string;
    sku: string;
    priceMinor: number;
    compareAtMinor?: number | null;
    availableForSale?: boolean;
    inventoryAvailable?: number;
    position?: number;
  },
) {
  const location = await prisma.location.findFirst({ where: { isDefault: true } });

  if (data.id) {
    const variant = await prisma.productVariant.update({
      where: { id: data.id },
      data: {
        title: data.title,
        sku: data.sku,
        priceMinor: data.priceMinor,
        compareAtMinor: data.compareAtMinor ?? undefined,
        availableForSale: data.availableForSale ?? true,
        ...(typeof data.position === "number" ? { position: data.position } : {}),
      },
    });
    if (location && typeof data.inventoryAvailable === "number") {
      await prisma.inventoryLevel.upsert({
        where: { variantId_locationId: { variantId: variant.id, locationId: location.id } },
        update: { available: data.inventoryAvailable },
        create: {
          variantId: variant.id,
          locationId: location.id,
          available: data.inventoryAvailable,
        },
      });
    }
    return variant;
  }

  return prisma.productVariant.create({
    data: {
      productId,
      title: data.title,
      sku: data.sku,
      priceMinor: data.priceMinor,
      compareAtMinor: data.compareAtMinor ?? undefined,
      availableForSale: data.availableForSale ?? true,
      position: data.position ?? 1,
      inventory: location
        ? {
            create: {
              locationId: location.id,
              available: data.inventoryAvailable ?? 0,
            },
          }
        : undefined,
    },
  });
}

export async function syncProductVariants(
  productId: string,
  rows: {
    id?: string;
    title: string;
    sku: string;
    priceMinor: number;
    availableForSale?: boolean;
    inventoryAvailable?: number;
  }[],
) {
  const normalized = rows
    .map((row) => ({
      id: row.id || undefined,
      title: row.title.trim() || "Default",
      sku: row.sku.trim(),
      priceMinor: row.priceMinor,
      availableForSale: row.availableForSale ?? true,
      inventoryAvailable: row.inventoryAvailable ?? 0,
    }))
    .filter((row) => row.sku.length > 0);

  const seen = new Set<string>();
  for (const row of normalized) {
    const key = row.sku.toLowerCase();
    if (seen.has(key)) {
      throw new Error(`SKU “${row.sku}” is listed twice. Each finish needs its own SKU.`);
    }
    seen.add(key);
  }

  const existing = await prisma.productVariant.findMany({
    where: { productId },
    select: { id: true, sku: true, title: true },
  });
  const byId = new Map(existing.map((variant) => [variant.id, variant]));
  const bySku = new Map(existing.map((variant) => [variant.sku.toLowerCase(), variant]));
  const claimed = new Set(
    normalized.flatMap((row) => (row.id && byId.has(row.id) ? [row.id] : [])),
  );

  for (const [index, row] of normalized.entries()) {
    let id = row.id && byId.has(row.id) ? row.id : undefined;
    if (!id) {
      const match = bySku.get(row.sku.toLowerCase());
      if (match && !claimed.has(match.id)) {
        id = match.id;
        claimed.add(match.id);
      }
    }

    const conflict = await prisma.productVariant.findFirst({
      where: {
        sku: { equals: row.sku, mode: "insensitive" },
        ...(id ? { id: { not: id } } : {}),
      },
      select: { title: true, productId: true, product: { select: { title: true } } },
    });
    if (conflict) {
      throw new Error(
        conflict.productId === productId
          ? `SKU “${row.sku}” is already used by “${conflict.title}”. Each finish needs its own SKU.`
          : `SKU “${row.sku}” is already used on ${conflict.product.title}. Choose a different SKU.`,
      );
    }

    await upsertVariant(productId, { ...row, id, position: index + 1 });
  }
}

export async function deleteVariant(productId: string, variantId: string) {
  const variant = await prisma.productVariant.findFirst({
    where: { id: variantId, productId },
    include: { _count: { select: { orderLines: true, checkoutLines: true } } },
  });
  if (!variant) return;
  if (variant._count.orderLines > 0 || variant._count.checkoutLines > 0) {
    throw new Error(`“${variant.title}” is already on an order, so it can’t be deleted.`);
  }
  await prisma.productMedia.updateMany({
    where: { variantId },
    data: { variantId: null },
  });
  await prisma.productVariant.delete({ where: { id: variantId } });
}

export async function setProductStatus(id: string, status: ProductStatus) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.update({ where: { id }, data: { status } });
    if (status === ProductStatus.ACTIVE) {
      await tx.productVariant.updateMany({
        where: { productId: id },
        data: { availableForSale: true },
      });
    } else {
      await tx.productVariant.updateMany({
        where: { productId: id },
        data: { availableForSale: false },
      });
    }
    return product;
  });
}

export async function deleteProduct(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      variants: { select: { id: true } },
    },
  });
  if (!product) throw new Error("Product not found");

  const variantIds = product.variants.map((v) => v.id);
  if (variantIds.length > 0) {
    const orderLineCount = await prisma.orderLine.count({
      where: { variantId: { in: variantIds } },
    });
    if (orderLineCount > 0) {
      throw new Error(
        "This product has order history. Archive it instead of deleting so past orders stay intact.",
      );
    }
  }

  // Cascades variants, media, collection links; order/checkout lines use SetNull on variant
  return prisma.product.delete({ where: { id } });
}
