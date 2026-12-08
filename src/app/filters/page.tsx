import { FiltersLanding } from "@/components/filters/FiltersLanding";
import { JsonLd } from "@/components/seo/JsonLd";
import { filterFaqs } from "@/lib/content/filters";
import { getProductById } from "@/lib/catalogue";
import { resolveMediaSrc } from "@/lib/media/resolve";
import { seo } from "@/lib/seo/metadata";
import { absoluteUrl, breadcrumbSchema, faqSchema, graph, indexableFaqs } from "@/lib/seo/schema";

export const metadata = seo.filters;

export const revalidate = 120;

export default async function FiltersPage() {
  const product = (await getProductById("blu-filter-600g")) ?? null;
  const imageSrc = product ? resolveMediaSrc(product.media.primary) : null;

  const jsonLd = graph(
    product
      ? {
          "@type": "Product",
          name: product.name,
          description: product.shortDescription || product.description,
          sku: product.sku,
          image: imageSrc ? [absoluteUrl(imageSrc)] : undefined,
          offers:
            product.priceMinor > 0
              ? {
                  "@type": "Offer",
                  priceCurrency: product.currency,
                  price: (product.priceMinor / 100).toFixed(2),
                  availability:
                    product.availability === "available"
                      ? "https://schema.org/InStock"
                      : "https://schema.org/PreOrder",
                  url: absoluteUrl("/filters"),
                }
              : undefined,
        }
      : { "@type": "WebPage", name: "Blu water filtration" },
    breadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Filters", href: "/filters" },
    ]),
    faqSchema(indexableFaqs(filterFaqs)),
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <FiltersLanding product={product} />
    </>
  );
}
