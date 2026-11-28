import type { Metadata } from "next";
import { DehumidifiersLanding } from "@/components/dehumidifiers/DehumidifiersLanding";
import { getProductsByCategory } from "@/lib/catalogue";
import { storeConfig } from "@/lib/config/store";
import { resolveMediaSrc } from "@/lib/media/resolve";

export const metadata: Metadata = {
  title: "Blu Dehumidifiers",
  description:
    "A drier, healthier home. Blu dehumidifiers help reduce excess humidity and create fresher, more comfortable living spaces. Better Living. By Blu.",
  alternates: {
    canonical: `${storeConfig.siteUrl}/dehumidifiers`,
  },
  openGraph: {
    title: "Blu Dehumidifiers — Better Living. By Blu.",
    description:
      "Take control of excess moisture and create a fresher, more comfortable home — especially in humid or coastal environments.",
    images: [
      {
        url: "/assets/lifestyle/dehumidifier-lifestyle.webp",
        alt: "Blu dehumidifier in a coastal living room",
      },
    ],
  },
};

export const dynamic = "force-dynamic";

export default async function DehumidifiersPage() {
  const products = (await getProductsByCategory("dehumidifiers")).filter(
    (p) => p.id === "blu-dehumidifier-20l" || p.id === "blu-dehumidifier-50l",
  );

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Blu Dehumidifiers",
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
      <DehumidifiersLanding products={products} />
    </>
  );
}
