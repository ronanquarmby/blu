import type { Metadata } from "next";
import { WaterSystemsLanding } from "@/components/water-systems/WaterSystemsLanding";
import { getProductById, getProductsByCategory } from "@/lib/catalogue";
import { storeConfig } from "@/lib/config/store";
import { resolveMediaSrc } from "@/lib/media/resolve";

export const metadata: Metadata = {
  title: "Blu Water Systems",
  description:
    "Your favourite drinks. One beautiful system. Blu 4-in-1 under-sink water systems and a dedicated water chiller. Better Living. By Blu.",
  alternates: {
    canonical: `${storeConfig.siteUrl}/water-systems`,
  },
  openGraph: {
    title: "Blu Water Systems — Better Living. By Blu.",
    description:
      "From your first coffee to your last refreshing sip — boiling, ice-cold, sparkling and ambient water, plus a Blu water chiller.",
    images: [
      {
        url: "/assets/lifestyle/water-lifestyle-kitchen.webp",
        alt: "Blu water system in a contemporary kitchen",
      },
    ],
  },
};

export const dynamic = "force-dynamic";

export default async function WaterSystemsPage() {
  const products = (await getProductsByCategory("water-systems")).filter(
    (p) => p.id === "blu-4in1-4l" || p.id === "blu-water-chiller",
  );
  const smartTap = (await getProductById("blu-smart-faucet")) ?? null;
  const filter100 = (await getProductById("blu-filter-100g")) ?? null;
  const filter600 = (await getProductById("blu-filter-600g")) ?? null;
  const addonProducts = [smartTap, filter100, filter600].filter(
    (p): p is NonNullable<typeof p> => Boolean(p),
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Blu Water Systems",
    itemListElement: products.map((product, index) => {
      const imageSrc = resolveMediaSrc(product.media.primary);
      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: product.name,
          description: product.description,
          sku: product.sku,
          image: imageSrc ? [`${storeConfig.siteUrl}${imageSrc}`] : undefined,
          offers: {
            "@type": "Offer",
            priceCurrency: product.currency,
            price: (product.priceMinor / 100).toFixed(2),
            availability:
              product.availability === "available"
                ? "https://schema.org/InStock"
                : "https://schema.org/PreOrder",
            url: `${storeConfig.siteUrl}/products/${product.slug}`,
          },
        },
      };
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <WaterSystemsLanding products={products} addonProducts={addonProducts} />
    </>
  );
}
