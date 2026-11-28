import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ShopFilters } from "@/components/commerce/ShopFilters";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { getAllProducts, getProductSalesUnits } from "@/lib/catalogue";
import { compareFeatured } from "@/lib/catalogue/featured-order";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse Blu water systems, dehumidifiers, filters and taps.",
};

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ category?: string; sort?: string }>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  let products = await getAllProducts();

  if (params.category) {
    products = products.filter((p) => p.category === params.category);
  }

  const sort = params.sort ?? "featured";
  const salesUnits =
    sort === "popularity" ? await getProductSalesUnits() : null;

  products = [...products].sort((a, b) => {
    if (sort === "price-asc") return a.priceMinor - b.priceMinor;
    if (sort === "price-desc") return b.priceMinor - a.priceMinor;
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "popularity" && salesUnits) {
      return (salesUnits.get(b.id) ?? 0) - (salesUnits.get(a.id) ?? 0);
    }
    // Featured (default): recommend filter systems before replacement cartridges
    return compareFeatured(a, b);
  });

  return (
    <div className="pt-28 pb-20">
      <SectionContainer>
        <p className="text-xs uppercase tracking-[0.18em] text-blu-muted">Shop</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl text-blu-deep">
          The Blu collection
        </h1>
        <p className="mt-4 max-w-xl text-blu-muted">
          Water systems, dehumidifiers, RO filters, and the Blu Smart Tap for compatible systems.
        </p>

        <div className="mt-10">
          <Suspense fallback={<div className="h-10" />}>
            <ShopFilters activeCategory={params.category ?? "all"} activeSort={sort} />
          </Suspense>
        </div>

        {products.length === 0 ? (
          <p className="mt-16 text-blu-muted">No products match this filter.</p>
        ) : (
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </SectionContainer>
    </div>
  );
}
