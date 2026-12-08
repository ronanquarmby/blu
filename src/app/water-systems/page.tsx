import { WaterSystemsLanding } from "@/components/water-systems/WaterSystemsLanding";
import { waterFaqs } from "@/lib/content/product-faqs";
import { JsonLd } from "@/components/seo/JsonLd";
import { getProductById, getProductsByCategory } from "@/lib/catalogue";
import { resolveMediaSrc } from "@/lib/media/resolve";
import { seo } from "@/lib/seo/metadata";
import { absoluteUrl, breadcrumbSchema, faqSchema, graph, indexableFaqs } from "@/lib/seo/schema";

export const metadata = seo.water;

export const revalidate = 120;

const waterSystemOrder = ["blu-4in1-4l", "blu-2in1", "blu-water-chiller"];

export default async function WaterSystemsPage() {
  const products = (await getProductsByCategory("water-systems"))
    .filter((p) => waterSystemOrder.includes(p.id))
    .sort((a, b) => waterSystemOrder.indexOf(a.id) - waterSystemOrder.indexOf(b.id));
  const kitIds = [
    "blu-smart-faucet",
    "blu-filter-100g",
    "blu-filter-600g",
    "blu-cartridge-ppc",
    "blu-cartridge-ro",
    "blu-cartridge-t33",
  ];
  const kitProducts = (
    await Promise.all(kitIds.map((id) => getProductById(id)))
  ).filter((product): product is NonNullable<typeof product> => Boolean(product));
  const addonProducts = kitProducts.filter((product) =>
    ["blu-smart-faucet", "blu-filter-100g", "blu-filter-600g"].includes(product.id),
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
                    url: absoluteUrl(`/products/${product.slug}`),
                  }
                : undefined,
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
      <WaterSystemsLanding
        products={products}
        addonProducts={addonProducts}
        kitProducts={kitProducts}
      />
    </>
  );
}
