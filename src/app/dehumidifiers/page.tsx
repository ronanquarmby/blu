import { DehumidifiersLanding } from "@/components/dehumidifiers/DehumidifiersLanding";
import { dehumidifierFaqs } from "@/lib/content/product-faqs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProductsByCategory } from "@/lib/catalogue";
import { resolveMediaSrc } from "@/lib/media/resolve";
import { seo } from "@/lib/seo/metadata";
import { absoluteUrl, breadcrumbSchema, faqSchema, graph, indexableFaqs } from "@/lib/seo/schema";

export const metadata = seo.dehumidifiers;

export const revalidate = 120;

export default async function DehumidifiersPage() {
  const products = (await getProductsByCategory("dehumidifiers")).filter(
    (p) => p.id === "blu-dehumidifier-20l" || p.id === "blu-dehumidifier-50l",
  );

  const jsonLd = graph(
    {
      "@type": "ItemList",
      name: "Blu home dehumidifiers",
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
      { name: "Dehumidifiers", href: "/dehumidifiers" },
    ]),
    faqSchema(indexableFaqs(dehumidifierFaqs)),
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <DehumidifiersLanding products={products} />
    </>
  );
}
