export type CartAddon = {
  productId: string;
  quantity: number;
};

export type CartLine = {
  id: string;
  productId: string;
  variantId?: string;
  /** Set when the line is a discounted package rather than a built setup. */
  bundleId?: string;
  quantity: number;
  addons: CartAddon[];
};

export type CartState = {
  lines: CartLine[];
  updatedAt: string;
};

export type ValidatedCartLine = CartLine & {
  unitPriceMinor: number;
  addonsTotalMinor: number;
  lineTotalMinor: number;
  productName: string;
  productSlug: string;
  sku: string;
  variantTitle?: string;
  imageUrl?: string;
  availability: string;
};

export type ValidatedCart = {
  lines: ValidatedCartLine[];
  subtotalMinor: number;
  currency: "ZAR";
};
