import { Suspense } from "react";
import type { Metadata } from "next";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ShopFilters } from "@/components/commerce/ShopFilters";
import { Breadcrumbs } from "@/components/seo/Breadcrumbs";
import { JsonLd } from "@/components/seo/JsonLd";
import { SectionContainer } from "@/components/ui/SectionContainer";
import { getAllProducts, getProductSalesUnits } from "@/lib/catalogue";
import { compareFeatured } from "@/lib/catalogue/featured-order";
import { seo } from "@/lib/seo/metadata";
import { breadcrumbSchema, graph } from "@/lib/seo/schema";

const shopCrumbs = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
];

export const revalidate = 120;

type SearchParams = Promise<{ category?: string; sort?: string }>;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const filtered = Boolean(params.category || (params.sort && params.sort !== "featured"));
  return {
    ...seo.shop,
    robots: filtered ? { index: false, follow: true } : seo.shop.robots,
  };
}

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
      <JsonLd data={graph(breadcrumbSchema(shopCrumbs))} />
      <SectionContainer>
        <Breadcrumbs items={shopCrumbs} />
        <p className="mt-6 text-xs uppercase tracking-[0.18em] text-blu-muted">Shop</p>
        <h1 className="mt-3 font-display text-4xl md:text-5xl text-blu-deep">
          Water systems, dehumidifiers and filters
        </h1>
        <p className="mt-4 max-w-xl text-blu-muted">
          Under-sink water systems, home dehumidifiers, RO filters, and the Blu Smart Tap for
          compatible systems. Ships nationwide across South Africa.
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
