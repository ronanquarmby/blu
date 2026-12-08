import { storeConfig } from "@/lib/config/store";
import type { Product, ProductCategory } from "@/lib/types/product";

export type Crumb = { name: string; href?: string };

export type FaqItem = { question: string; answer: string };

const site = storeConfig.siteUrl;

export function absoluteUrl(path: string) {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${site}${path.startsWith("/") ? path : `/${path}`}`;
}

export const mainPages: { name: string; href: string; description: string }[] = [
  {
    name: "Water Systems",
    href: "/water-systems",
    description: "Under-sink 4-in-1 and water chiller systems for South African homes.",
  },
  {
    name: "Dehumidifiers",
    href: "/dehumidifiers",
    description: "20L and 50L dehumidifiers for humid and coastal homes.",
  },
  {
    name: "Filters",
    href: "/filters",
    description: "The Blu 600G under-sink RO filter, with PPC, RO and T33 cartridges.",
  },
  {
    name: "Shop",
    href: "/shop",
    description: "Blu smart home appliances, including water systems, dehumidifiers, filters and taps.",
  },
  {
    name: "Our Story",
    href: "/about",
    description: "Blu is a smart home brand for better living, based in Johannesburg.",
  },
  {
    name: "FAQ",
    href: "/faq",
    description: "Shipping, warranty, water systems and dehumidifier questions.",
  },
  {
    name: "Contact",
    href: "/contact",
    description: "Talk to the Blu team in Johannesburg.",
  },
];

export function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${site}/#organization`,
    name: "Blu",
    alternateName: ["Blu Living", "Better Living. By Blu."],
    url: site,
    logo: absoluteUrl("/android-chrome-512x512.png"),
    description:
      "Blu is a family-run Johannesburg smart home brand. Better Living. By Blu. Blu creates thoughtfully designed appliances for healthier, more comfortable homes, restaurants and hotels across South Africa. The current range includes water systems and dehumidifiers, and the brand is built to grow into a wider range of smart home appliances.",
    areaServed: { "@type": "Country", name: "South Africa" },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Johannesburg",
      addressCountry: "ZA",
    },
    brand: { "@type": "Brand", name: "Blu" },
  };
}

export function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${site}/#website`,
    name: "Blu",
    url: site,
    description:
      "Smart home solutions for better living. Thoughtfully designed appliances for healthier, more comfortable homes across South Africa.",
    inLanguage: "en-ZA",
    publisher: { "@id": `${site}/#organization` },
  };
}

export function mainPagesSchema() {
  return {
    "@type": "ItemList",
    "@id": `${site}/#main-pages`,
    name: "Blu pages",
    itemListElement: mainPages.map((page, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: page.name,
      description: page.description,
      url: absoluteUrl(page.href),
    })),
  };
}

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationSchema(), websiteSchema(), mainPagesSchema()],
  };
}

export function breadcrumbSchema(items: Crumb[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...(item.href ? { item: absoluteUrl(item.href) } : {}),
    })),
  };
}

const uncertainAnswer =
  /will be (confirmed|published|supplied)|still to be|placeholder|to be confirmed|before launch|before orders open|do not rely/i;

/** Keep FAQ rich results to answers that are already settled on the site. */
export function indexableFaqs(items: readonly FaqItem[]) {
  return items.filter((item) => !uncertainAnswer.test(item.answer));
}

export function faqSchema(items: readonly FaqItem[]) {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

const categoryCrumb: Record<ProductCategory, Crumb> = {
  "water-systems": { name: "Water Systems", href: "/water-systems" },
  dehumidifiers: { name: "Dehumidifiers", href: "/dehumidifiers" },
  filters: { name: "Filters", href: "/filters" },
  taps: { name: "Taps", href: "/shop?category=taps" },
};

export function productCrumbs(product: Pick<Product, "name" | "category" | "slug">): Crumb[] {
  return [
    { name: "Home", href: "/" },
    { name: "Shop", href: "/shop" },
    categoryCrumb[product.category],
    { name: product.name, href: `/products/${product.slug}` },
  ];
}

export function productGraph(product: Product) {
  const images = (product.media.gallery.length ? product.media.gallery : [product.media.primary])
    .filter(Boolean)
    .map(absoluteUrl);
  const faqs = indexableFaqs(product.faq);
  const crumbs = productCrumbs(product);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        description: product.shortDescription || product.description,
        sku: product.sku,
        brand: { "@type": "Brand", name: "Blu" },
        image: images.length ? images : undefined,
        category: product.family,
        offers: {
          "@type": "Offer",
          priceCurrency: product.currency,
          price: (product.priceMinor / 100).toFixed(2),
          availability:
            product.availability === "available"
              ? "https://schema.org/InStock"
              : product.availability === "coming-soon"
                ? "https://schema.org/PreOrder"
                : "https://schema.org/OutOfStock",
          url: absoluteUrl(`/products/${product.slug}`),
          areaServed: "ZA",
        },
      },
      breadcrumbSchema(crumbs),
      ...(faqs.length ? [faqSchema(faqs)] : []),
    ],
  };
}

export function graph(...nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}
