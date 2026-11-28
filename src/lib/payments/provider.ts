import { z } from "zod";
import { storeConfig } from "@/lib/config/store";

export const checkoutCustomerSchema = z.object({
  email: z.string().email(),
  phone: z.string().min(7).max(30).optional().or(z.literal("")),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  createAccount: z.boolean().optional(),
  password: z.string().min(8).max(128).optional().or(z.literal("")),
});

export const checkoutAddressSchema = z.object({
  line1: z.string().min(1).max(120),
  line2: z.string().max(120).optional().or(z.literal("")),
  unitNumber: z.string().max(40).optional().or(z.literal("")),
  city: z.string().min(1).max(80),
  province: z.string().min(1).max(80),
  postalCode: z.string().min(1).max(20),
  country: z.string().min(2).max(2).default("ZA"),
});

export const checkoutPayloadSchema = z.object({
  customer: checkoutCustomerSchema,
  shipping: checkoutAddressSchema,
  billingSameAsShipping: z.boolean().default(true),
  billing: checkoutAddressSchema.optional(),
  shippingMethodId: z.string().default("standard-pending"),
  discountCode: z.string().optional().or(z.literal("")),
  checkoutToken: z.string().optional().or(z.literal("")),
  cart: z.object({
    lines: z.array(
      z.object({
        id: z.string(),
        productId: z.string(),
        quantity: z.number().int().min(1).max(20),
        addons: z.array(
          z.object({
            productId: z.string(),
            quantity: z.number().int().min(1).max(20),
          }),
        ),
      }),
    ),
    updatedAt: z.string(),
  }),
});

export type CheckoutPayload = z.infer<typeof checkoutPayloadSchema>;

export type PaymentSession = {
  provider: string;
  mode: "test" | "live";
  paymentId: string;
  redirectUrl: string | null;
  clientSecret: string | null;
  status: "requires_action" | "pending" | "succeeded" | "failed";
};

export interface PaymentProvider {
  id: string;
  createPayment(input: {
    orderId: string;
    amountMinor: number;
    currency: string;
    customerEmail: string;
    metadata?: Record<string, string>;
  }): Promise<PaymentSession>;
  verifyWebhook?(payload: string, signature: string): Promise<boolean>;
}

/** Test provider — no external credentials required. */
export class TestPaymentProvider implements PaymentProvider {
  id = "test";

  async createPayment(input: {
    orderId: string;
    amountMinor: number;
    currency: string;
    customerEmail: string;
  }): Promise<PaymentSession> {
    const paymentId = `test_pay_${input.orderId}`;
    return {
      provider: this.id,
      mode: "test",
      paymentId,
      redirectUrl: `/checkout/success?order=${input.orderId}&payment=${paymentId}`,
      clientSecret: null,
      status: "succeeded",
    };
  }
}

/**
 * Adapter stubs for merchant-approved gateways.
 * Real credentials must be configured before enabling live payments.
 */
export class ConfigurablePaymentProvider implements PaymentProvider {
  id: string;

  constructor(id: string) {
    this.id = id;
  }

  async createPayment(): Promise<PaymentSession> {
    throw new Error(
      `Payment provider "${this.id}" is not fully configured. Set credentials and switch PAYMENT_PROVIDER after merchant approval.`,
    );
  }
}

export function getPaymentProvider(): PaymentProvider {
  const provider = storeConfig.payment.provider;
  if (provider === "test" || storeConfig.payment.testMode) {
    return new TestPaymentProvider();
  }
  return new ConfigurablePaymentProvider(provider);
}
