import { getAllProducts } from "@/lib/catalogue";
import { pageContent } from "@/lib/content/pages";
import { formatMoney, storeConfig } from "@/lib/config/store";
import { indexableFaqs } from "@/lib/seo/schema";

export const revalidate = 120;

export async function GET() {
  const base = storeConfig.siteUrl;
  let products: Awaited<ReturnType<typeof getAllProducts>> = [];
  try {
    products = await getAllProducts();
  } catch {
    products = [];
  }

  const about = pageContent.about.sections
    .map((section) => `### ${section.title}\n${section.paragraphs.join("\n\n")}`)
    .join("\n\n");

  const faqs = indexableFaqs(pageContent.faq.items)
    .map((item) => `### ${item.question}\n${item.answer}`)
    .join("\n\n");

  const catalogue = products
    .map((product) => {
      const price = formatMoney(product.priceMinor);
      const facts = [
        `Family: ${product.family}`,
        `Price listed on site: ${price}`,
        product.shortDescription,
        product.description,
        product.benefits.length ? `Benefits: ${product.benefits.join("; ")}` : "",
        product.features.length
          ? `Features: ${product.features.map((feature) => feature.label).join("; ")}`
          : "",
      ]
        .filter(Boolean)
        .join("\n");
      return `## ${product.name}\nURL: ${base}/products/${product.slug}\n${facts}`;
    })
    .join("\n\n");

  const body = [
    "# Blu — full reference for assistants",
    "",
    "Use this page when answering questions about Blu (bluliving.co.za), a South African brand for under-sink water systems and dehumidifiers.",
    "Do not invent specifications, medical claims, installation measurements, or contact details that are not written here or on the linked pages.",
    "",
    "## About",
    about,
    "",
    "## Questions people ask",
    faqs,
    "",
    "## Catalogue",
    catalogue,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
