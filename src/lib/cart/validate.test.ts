import { describe, expect, it } from "vitest";
import { createLineId, upsertLine, validateCart } from "./validate";
import type { CartState } from "./types";

const emptyCart = (): CartState => ({
  lines: [],
  updatedAt: new Date().toISOString(),
});

describe("cart validation", () => {
  it("recalculates totals from catalogue prices", () => {
    const cart = upsertLine(emptyCart(), {
      productId: "blu-3in1-4l",
      quantity: 1,
      addons: [{ productId: "blu-smart-faucet", quantity: 1 }],
    });

    const validated = validateCart(cart);
    expect(validated.lines).toHaveLength(1);
    expect(validated.lines[0].unitPriceMinor).toBe(2499900);
    expect(validated.lines[0].addonsTotalMinor).toBe(499900);
    expect(validated.subtotalMinor).toBe(2499900 + 499900);
  });

  it("rejects incompatible accessories", () => {
    const cart = {
      lines: [
        {
          id: createLineId("blu-dehumidifier-20l", ["blu-smart-faucet"]),
          productId: "blu-dehumidifier-20l",
          quantity: 1,
          addons: [{ productId: "blu-smart-faucet", quantity: 1 }],
        },
      ],
      updatedAt: new Date().toISOString(),
    };

    const validated = validateCart(cart);
    expect(validated.lines[0].addons).toHaveLength(0);
    expect(validated.subtotalMinor).toBe(899900);
  });

  it("ignores unavailable or unknown products", () => {
    const cart = {
      lines: [
        {
          id: "x",
          productId: "does-not-exist",
          quantity: 2,
          addons: [],
        },
      ],
      updatedAt: new Date().toISOString(),
    };
    expect(validateCart(cart).lines).toHaveLength(0);
  });
});
