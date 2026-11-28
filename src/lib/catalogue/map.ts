import type { Product as DbProduct, ProductMedia, ProductVariant } from "@prisma/client";
import type { Product, ProductCategory } from "@/lib/types/product";
import type { ProductContent } from "./types";

type DbProductFull = DbProduct & {
  variants: ProductVariant[];
  media: ProductMedia[];
};

function asCategory(value: string | null | undefined): ProductCategory {
  if (value === "accessories") return "taps";
  if (
    value === "dehumidifiers" ||
    value === "taps" ||
    value === "water-systems" ||
    value === "filters"
  ) {
    return value;
  }
  return "water-systems";
}

export function mapDbProductToStorefront(product: DbProductFull): Product {
  const variant = product.variants[0];
  const mediaSorted = [...product.media].sort((a, b) => a.position - b.position);
  const content = (product.content ?? {}) as ProductContent;

  const galleryUrls = mediaSorted.map((m) => m.url).filter(Boolean);
  const primaryUrl = galleryUrls[0] ?? "";

  const available =
    product.status === "ACTIVE" && (variant?.availableForSale ?? false)
      ? "available"
      : product.status === "DRAFT"
        ? "coming-soon"
        : "unavailable";

  return {
    id: product.legacyId ?? product.id,
    slug: product.handle,
    sku: variant?.sku ?? product.handle.toUpperCase(),
    name: product.title,
    shortName: variant?.title ?? product.title,
    category: asCategory(product.category),
    family: product.family ?? product.title,
    description: product.description,
    shortDescription: product.shortDescription ?? "",
    priceMinor: variant?.priceMinor ?? 0,
    compareAtPriceMinor: variant?.compareAtMinor ?? null,
    currency: "ZAR",
    availability: available,
    features: content.features ?? [],
    specs: content.specs ?? [],
    media: {
      primary: primaryUrl,
      gallery: galleryUrls.length > 0 ? galleryUrls : primaryUrl ? [primaryUrl] : [],
    },
    compatibleAddons: content.compatibleAddons ?? [],
    relatedProductIds: content.relatedProductIds ?? [],
    seo: {
      title: product.seoTitle ?? product.title,
      description: product.seoDescription ?? product.shortDescription ?? product.description,
    },
    benefits: content.benefits ?? [],
    howItWorks: content.howItWorks ?? [],
    installation: content.installation,
    faq: content.faq ?? [],
    shippingNote:
      content.shippingNote ?? "Shipping timelines and rates will be confirmed before launch.",
    warrantyNote:
      content.warrantyNote ?? "Warranty terms will be published once finalised.",
    capabilities: content.capabilities,
  };
}
