import type { Metadata } from "next";

const shareImage = "/assets/lifestyle/water-lifestyle-kitchen.webp";

/** Title without the brand suffix. The root template appends " | Blu". */
export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  /** Use when the title already includes the brand, so it is not repeated. */
  absoluteTitle?: string;
  image?: string;
  imageAlt?: string;
  index?: boolean;
}): Metadata {
  const socialTitle = input.absoluteTitle ?? `${input.title} | Blu`;
  const image = input.image ?? shareImage;
  return {
    title: input.absoluteTitle ? { absolute: input.absoluteTitle } : input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      title: socialTitle,
      description: input.description,
      url: input.path,
      siteName: "Blu",
      locale: "en_ZA",
      type: "website",
      images: [{ url: image, alt: input.imageAlt ?? "Blu — Better Living" }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description: input.description,
      images: [image],
    },
    robots:
      input.index === false
        ? { index: false, follow: false }
        : {
            index: true,
            follow: true,
            googleBot: {
              index: true,
              follow: true,
              "max-image-preview": "large",
              "max-snippet": -1,
              "max-video-preview": -1,
            },
          },
  };
}

export const seo = {
  home: pageMetadata({
    title: "Blu",
    absoluteTitle: "Blu | Better Living. Smart Home Solutions",
    description:
      "Better living, by Blu. Smart home solutions for healthier, more comfortable homes across South Africa, with a growing range of thoughtfully designed appliances.",
    path: "/",
    image: "/assets/lifestyle/water-lifestyle-kitchen.webp",
  }),
  shop: pageMetadata({
    title: "Shop Smart Home Appliances",
    description:
      "Shop Blu smart home appliances. Water systems, dehumidifiers, filters, taps and more, for healthier homes across South Africa.",
    path: "/shop",
  }),
  water: pageMetadata({
    title: "Under-Sink Water Systems",
    description:
      "Blu 4-in-1 under-sink water systems give boiling, ice-cold, sparkling and ambient water from one unit, plus a dedicated water chiller. Shop in South Africa.",
    path: "/water-systems",
    image: "/assets/lifestyle/water-lifestyle-kitchen.webp",
    imageAlt: "Blu under-sink water system in a South African kitchen",
  }),
  dehumidifiers: pageMetadata({
    title: "Home Dehumidifiers",
    description:
      "Blu 20L and 50L dehumidifiers help reduce excess humidity and the damp conditions that encourage mould. Made for humid and coastal South African homes.",
    path: "/dehumidifiers",
    image: "/assets/lifestyle/dehumidifier-lifestyle.webp",
    imageAlt: "Blu dehumidifier in a coastal living room",
  }),
  filters: pageMetadata({
    title: "600G Water Filter",
    description:
      "The Blu 600G under-sink RO filter for South African kitchens. Three stages, starter cartridges included, and a simple replacement rhythm for PPC, RO and T33.",
    path: "/filters",
    image: "/assets/lifestyle/filters-lifestyle-kitchen.webp",
    imageAlt: "Blu under-sink water filter in a kitchen",
  }),
  about: pageMetadata({
    title: "Our Story",
    absoluteTitle: "About Blu | Better Living. Smart Home Solutions",
    description:
      "Blu is a family-run Johannesburg brand creating smart home solutions for better living — for homes, restaurants and hotels across South Africa.",
    path: "/about",
  }),
  faq: pageMetadata({
    title: "Water System & Dehumidifier FAQ",
    description:
      "Answers on Blu under-sink water systems, the Smart Tap, RO filters, dehumidifiers, South African shipping, 14-day returns and the 1-year warranty.",
    path: "/faq",
  }),
  contact: pageMetadata({
    title: "Contact Our Johannesburg Team",
    description:
      "Contact Blu in Johannesburg about under-sink water systems, dehumidifiers, orders and support. We reply within 1–2 business days and ship nationwide.",
    path: "/contact",
  }),
  manuals: pageMetadata({
    title: "Product Manuals & Guides",
    description:
      "Find manuals and guides for Blu under-sink water systems, dehumidifiers and RO filters. Look up the guide for your model.",
    path: "/manuals",
  }),
  shipping: pageMetadata({
    title: "Shipping & Returns",
    description:
      "Blu ships nationwide across South Africa with Standard and Express options. Unused products in the original box can be returned within 14 days.",
    path: "/shipping-returns",
  }),
  warranty: pageMetadata({
    title: "1-Year Product Warranty",
    description:
      "Blu’s 1-year limited warranty covers manufacturing defects on water systems, dehumidifiers and eligible accessories under normal use in South Africa.",
    path: "/warranty",
  }),
  privacy: pageMetadata({
    title: "Privacy Policy",
    description:
      "How Blu collects and uses personal and order information when you shop for water systems and dehumidifiers in South Africa.",
    path: "/privacy",
  }),
  terms: pageMetadata({
    title: "Terms & Conditions",
    description:
      "Terms for buying Blu water systems, dehumidifiers and accessories, including shipping, returns and site use in South Africa.",
    path: "/terms",
  }),
} as const;
