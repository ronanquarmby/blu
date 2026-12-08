"use client";

import { useState } from "react";
import { ProductImageLoupe } from "@/components/commerce/ProductImageLoupe";
import { PlaceholderMedia } from "@/components/media/PlaceholderMedia";

export function ProductGallery({
  images,
  productName,
}: {
  images: string[];
  productName: string;
}) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const current = images[active] ?? images[0];

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-xl flex-col gap-3 lg:mx-0 lg:max-w-none">
      {/*
        Fixed stage: mobile uses aspect ratio; desktop fills the stretched grid cell.
        Absolute media so switching thumbnails never changes container size.
      */}
      <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:min-h-[22rem] lg:flex-1 lg:min-h-0">
        <button
          type="button"
          className="absolute inset-0 overflow-hidden rounded-2xl bg-white text-left shadow-sm"
          onClick={() => setZoomed(true)}
          aria-label={`Zoom ${productName} image`}
        >
          {current ? (
            <ProductImageLoupe src={current} alt={productName} />
          ) : (
            <PlaceholderMedia alt={productName} className="absolute inset-0 h-full w-full" />
          )}
        </button>
      </div>

      {images.length > 1 && (
        <div className="flex shrink-0 justify-center gap-2 overflow-x-auto lg:justify-start">
          {images.map((url, index) => (
            <button
              key={`${url}-${index}`}
              type="button"
              className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border bg-white ${
                index === active ? "border-blu-teal" : "border-blu-border/70"
              }`}
              onClick={() => setActive(index)}
              aria-label={`View image ${index + 1}`}
            >
              <PlaceholderMedia src={url} alt={`${productName} ${index + 1}`} label="" />
            </button>
          ))}
        </div>
      )}

      {zoomed && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-blu-deep/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product image"
          onClick={() => setZoomed(false)}
        >
          <div className="relative h-[min(80vh,720px)] w-full max-w-3xl overflow-hidden rounded-[var(--rde-radius)]">
            <PlaceholderMedia src={current} alt={productName} />
          </div>
        </div>
      )}
    </div>
  );
}
