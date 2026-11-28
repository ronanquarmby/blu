import { formatMoney, storeConfig } from "@/lib/config/store";
import type { ValidatedCart } from "@/lib/cart/types";

export function CartSummary({
  cart,
  shippingMinor = 0,
  discountMinor = 0,
  shippingConfigured,
}: {
  cart: ValidatedCart;
  shippingMinor?: number;
  discountMinor?: number;
  /** When true (checkout with rates loaded), show shipping amount. */
  shippingConfigured?: boolean;
}) {
  const total = Math.max(cart.subtotalMinor - discountMinor + shippingMinor, 0);
  const showShippingAmount =
    shippingConfigured === true || shippingMinor > 0;

  return (
    <div className="space-y-3 text-sm">
      <div className="flex justify-between">
        <span className="text-blu-muted">Subtotal</span>
        <span className="tabular-nums">{formatMoney(cart.subtotalMinor)}</span>
      </div>
      {discountMinor > 0 && (
        <div className="flex justify-between text-blu-teal">
          <span>Discount</span>
          <span className="tabular-nums">−{formatMoney(discountMinor)}</span>
        </div>
      )}
      <div className="flex justify-between">
        <span className="text-blu-muted">Shipping</span>
        <span className="text-right max-w-[14rem] tabular-nums">
          {showShippingAmount
            ? formatMoney(shippingMinor)
            : "Calculated at checkout"}
        </span>
      </div>
      <div className="flex justify-between border-t border-blu-deep/10 pt-3 text-base font-medium">
        <span>Total</span>
        <span className="tabular-nums">{formatMoney(total)}</span>
      </div>
      {storeConfig.pricesArePlaceholder && (
        <p className="text-xs text-blu-muted">
          Prices are draft placeholders pending merchant confirmation.
        </p>
      )}
    </div>
  );
}
