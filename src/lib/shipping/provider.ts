/**
 * Shipping provider adapter interface.
 * Manual rates are the default; Bob Go (or others) plug in later without rewriting order flows.
 */

export type ShippingAddress = {
  line1: string;
  line2?: string;
  city: string;
  province: string;
  postalCode: string;
  country: string;
};

export type ShippingQuoteRequest = {
  address: Pick<ShippingAddress, "country"> & Partial<Omit<ShippingAddress, "country">>;
  subtotalMinor: number;
  weightGrams?: number;
  items?: { sku?: string; quantity: number; priceMinor: number }[];
};

export type ShippingQuote = {
  id: string;
  name: string;
  priceMinor: number;
  currency: string;
  estimatedDaysMin?: number;
  estimatedDaysMax?: number;
  provider: string;
  meta?: Record<string, unknown>;
};

export type CreateShipmentRequest = {
  orderId: string;
  orderReference: string;
  address: ShippingAddress;
  rateId: string;
  lines: { title: string; sku?: string; quantity: number }[];
};

export type ShipmentResult = {
  providerRef: string;
  trackingNumber?: string;
  trackingUrl?: string;
  labelUrl?: string;
  carrier?: string;
};

export interface ShippingProvider {
  readonly id: string;
  readonly label: string;
  isConfigured(): Promise<boolean>;
  getQuotes(req: ShippingQuoteRequest): Promise<ShippingQuote[]>;
  createShipment?(req: CreateShipmentRequest): Promise<ShipmentResult>;
}
