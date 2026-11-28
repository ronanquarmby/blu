import Link from "next/link";
import { PlaceholderMedia } from "@/components/media/PlaceholderMedia";
import { getManualForSlug } from "@/lib/content/manuals";
import type { Product } from "@/lib/types/product";

export function ManualsGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <p className="text-center text-blu-muted">
        Product manuals will appear here once catalogue products are available.
      </p>
    );
  }

  return (
    <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => {
        const manual = getManualForSlug(product.slug);
        const pdfUrl = manual?.pdfUrl?.trim() || null;
        const actionLabel = manual?.label ?? "View PDF";

        return (
          <li key={product.id} className="flex flex-col">
            <div className="overflow-hidden rounded-2xl bg-white">
              <div className="aspect-[4/3] bg-[#F4F7FA]">
                <PlaceholderMedia
                  src={product.media.primary || undefined}
                  alt={product.name}
                  className="h-full w-full object-contain p-6"
                />
              </div>
              <div className="px-5 py-5">
                <p className="text-xs uppercase tracking-[0.14em] text-blu-muted">
                  {product.category === "water-systems"
                    ? "Water system"
                    : product.category === "dehumidifiers"
                      ? "Dehumidifier"
                      : product.category === "filters"
                        ? "Filter"
                        : product.category === "taps"
                          ? "Tap"
                          : "Product"}
                </p>
                <h2 className="mt-1.5 font-display text-xl text-blu-deep">{product.name}</h2>
                <p className="mt-1 text-sm text-blu-muted">{product.shortName}</p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {pdfUrl ? (
                    <a
                      href={pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex cursor-pointer items-center justify-center rounded-full bg-blu-teal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blu-deep"
                    >
                      {actionLabel}
                    </a>
                  ) : (
                    <span className="inline-flex items-center rounded-full border border-blu-border px-4 py-2 text-sm text-blu-muted">
                      Manual coming soon
                    </span>
                  )}
                  <Link
                    href={`/products/${product.slug}`}
                    className="text-sm text-blu-teal hover:underline"
                  >
                    View product
                  </Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
