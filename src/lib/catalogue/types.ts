import type {
  CompatibleAddon,
  ProductFeature,
  ProductSpec,
} from "@/lib/types/product";

/** JSON blob stored on Product.content */
export type ProductContent = {
  features?: ProductFeature[];
  specs?: ProductSpec[];
  benefits?: string[];
  howItWorks?: string[];
  installation?: string[];
  faq?: { question: string; answer: string }[];
  shippingNote?: string;
  warrantyNote?: string;
  capabilities?: {
    boiling?: boolean;
    cold?: boolean;
    sparkling?: boolean;
    ambient?: boolean;
    capacityLitres?: number | null;
  };
  /** Short label used in add-ons and comparison chips. Finish names live on variants. */
  shortName?: string;
  /** Stable storefront ids (legacyId) for add-ons / related */
  compatibleAddons?: CompatibleAddon[];
  relatedProductIds?: string[];
};
