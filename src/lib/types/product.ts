export type ProductCategory = "water-systems" | "dehumidifiers" | "filters" | "taps";

export type Availability = "available" | "coming-soon" | "unavailable";

export type ProductMedia = {
  primary: string;
  gallery: string[];
  lifestyle?: string;
  detail?: string[];
  mobile?: string;
};

export type ProductSpec = {
  label: string;
  value: string;
  /** When true, value is editable placeholder pending final specs. */
  pending?: boolean;
};

export type ProductFeature = {
  id: string;
  label: string;
  description?: string;
};

export type CompatibleAddon = {
  productId: string;
  required?: boolean;
  defaultSelected?: boolean;
};

export type ProductVariantChoice = {
  id: string;
  title: string;
  sku: string;
  priceMinor: number;
  compareAtPriceMinor?: number | null;
  available: boolean;
  images: string[];
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortName: string;
  /** Finish, size, or other choices. One listing stays one product. */
  variants?: ProductVariantChoice[];
  category: ProductCategory;
  family: string;
  description: string;
  shortDescription: string;
  priceMinor: number;
  compareAtPriceMinor?: number | null;
  currency: "ZAR";
  availability: Availability;
  features: ProductFeature[];
  specs: ProductSpec[];
  media: ProductMedia;
  compatibleAddons: CompatibleAddon[];
  relatedProductIds: string[];
  seo: {
    title: string;
    description: string;
  };
  benefits: string[];
  howItWorks: string[];
  installation?: string[];
  faq: { question: string; answer: string }[];
  shippingNote: string;
  warrantyNote: string;
  /** Water mode flags for comparison tables */
  capabilities?: {
    boiling?: boolean;
    cold?: boolean;
    sparkling?: boolean;
    ambient?: boolean;
    capacityLitres?: number | null;
  };
};

export type CategoryMeta = {
  id: ProductCategory;
  slug: string;
  name: string;
  heroHeading: string;
  heroBody: string;
  href: string;
};
