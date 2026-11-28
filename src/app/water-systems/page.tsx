import { WaterSystemsLanding } from "@/components/water-systems/WaterSystemsLanding";
import { waterFaqs } from "@/lib/content/product-faqs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProductById, getProductsByCategory } from "@/lib/catalogue";
import { resolveMediaSrc } from "@/lib/media/resolve";
import { seo } from "@/lib/seo/metadata";
import { absoluteUrl, breadcrumbSchema, faqSchema, graph, indexableFaqs } from "@/lib/seo/schema";

export const metadata = seo.water;

export const revalidate = 120;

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

  const jsonLd = graph(
    {
      "@type": "ItemList",
      name: "Blu under-sink water systems",
      itemListElement: products.map((product, index) => {
        const imageSrc = resolveMediaSrc(product.media.primary);
        return {
          "@type": "ListItem",
          position: index + 1,
          name: product.name,
          url: absoluteUrl(`/products/${product.slug}`),
          item: {
            "@type": "Product",
            name: product.name,
            description: product.shortDescription || product.description,
            sku: product.sku,
            image: imageSrc ? [absoluteUrl(imageSrc)] : undefined,
            offers: {
              "@type": "Offer",
              priceCurrency: product.currency,
              price: (product.priceMinor / 100).toFixed(2),
              availability:
                product.availability === "available"
                  ? "https://schema.org/InStock"
                  : "https://schema.org/PreOrder",
              url: absoluteUrl(`/products/${product.slug}`),
            },
          },
        };
      }),
    },
    breadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Water Systems", href: "/water-systems" },
    ]),
    faqSchema(indexableFaqs(waterFaqs)),
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <WaterSystemsLanding products={products} addonProducts={addonProducts} />
    </>
  );
}
