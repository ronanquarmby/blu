"use client";

import { useState } from "react";
import { ProductGallery } from "@/components/commerce/ProductGallery";
import { ProductPurchasePanel } from "@/components/commerce/ProductPurchasePanel";
import type { Product } from "@/lib/types/product";

export function ProductVariantSection({
  product,
  compatibleAddons,
}: {
  product: Product;
  compatibleAddons: Product[];
}) {
  const choices = product.variants ?? [];
  const [variantId, setVariantId] = useState(choices[0]?.id ?? "");
  const selected = choices.find((variant) => variant.id === variantId) ?? choices[0];
  const images =
    selected != null
      ? selected.images
      : product.media.gallery.length > 0
        ? product.media.gallery
        : product.media.primary
          ? [product.media.primary]
          : [];

  return (
    <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-16 xl:gap-20">
      <ProductGallery
        key={selected?.id ?? "default"}
        images={images}
        productName={
          selected && choices.length > 1 ? `${product.name} ${selected.title}` : product.name
        }
      />
      <div className="flex h-full flex-col justify-start lg:pt-1">
        <ProductPurchasePanel
          product={product}
          compatibleAddons={compatibleAddons}
          variantId={variantId}
          onVariantChange={setVariantId}
        />
      </div>
    </div>
  );
}
