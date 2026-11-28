import { describe, expect, it } from "vitest";
import { applyDiscountCode, createOrder } from "./store";
import { validateCart } from "@/lib/cart/validate";
import type { CheckoutPayload } from "@/lib/payments/provider";

const payload: CheckoutPayload = {
  customer: {
    email: "guest@example.com",
    phone: "",
    firstName: "Ava",
    lastName: "Blu",
  },
  shipping: {
    line1: "1 Ocean Road",
    line2: "",
    city: "Cape Town",
    province: "Western Cape",
    postalCode: "8001",
    country: "ZA",
  },
  billingSameAsShipping: true,
  shippingMethodId: "standard-pending",
  discountCode: "BLUTEST10",
  cart: {
    lines: [
      {
        id: "blu-20l__base",
        productId: "blu-dehumidifier-20l",
        quantity: 1,
        addons: [],
      },
    ],
    updatedAt: new Date().toISOString(),
  },
};

describe("orders", () => {
  it("creates idempotent orders", () => {
    const cart = validateCart(payload.cart);
    const a = createOrder({ payload, cart, idempotencyKey: "test-key-1" });
    const b = createOrder({ payload, cart, idempotencyKey: "test-key-1" });
    expect(a.id).toBe(b.id);
    expect(a.reference).toBe(b.reference);
  });

  it("applies test discount foundation", () => {
    const result = applyDiscountCode("BLUTEST10", 100000);
    expect(result.discountMinor).toBe(10000);
  });
});
