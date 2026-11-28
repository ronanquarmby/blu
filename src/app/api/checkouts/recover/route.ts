import { NextResponse } from "next/server";
import { CheckoutStatus } from "@prisma/client";
import {
  cartStateFromCheckout,
  getCheckoutForRecovery,
} from "@/lib/checkouts/service";
import { evaluateDiscountCode } from "@/lib/discounts/service";
import { formatMoney } from "@/lib/config/store";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token")?.trim();
  if (!token) {
    return NextResponse.json({ error: "Missing recovery token" }, { status: 400 });
  }

  const checkout = await getCheckoutForRecovery(token);
  if (!checkout) {
    return NextResponse.json({ error: "Checkout not found" }, { status: 404 });
  }
  if (checkout.status === CheckoutStatus.COMPLETED) {
    return NextResponse.json(
      { error: "This checkout was already completed." },
      { status: 410 },
    );
  }

  const { cart, discountCode } = cartStateFromCheckout(checkout);
  if (cart.lines.length === 0) {
    return NextResponse.json(
      { error: "No cart items available to recover." },
      { status: 400 },
    );
  }

  let discountLabel: string | null = null;
  let discountMinor = 0;
  if (discountCode) {
    const evaluated = await evaluateDiscountCode(discountCode, checkout.subtotalMinor, {
      bypassLoginCheck: true,
      customerEmail: checkout.email ?? checkout.customer?.email,
    });
    if (evaluated.ok) {
      discountMinor = evaluated.amountMinor;
      discountLabel =
        evaluated.discount.type === "PERCENTAGE"
          ? `${evaluated.discount.valuePercent}% off`
          : evaluated.discount.type === "FIXED_AMOUNT"
            ? `${formatMoney(evaluated.discount.valueMinor ?? 0)} off`
            : evaluated.discount.type === "FREE_SHIPPING"
              ? "Free shipping"
              : discountCode;
    }
  }

  return NextResponse.json({
    token: checkout.token,
    email: checkout.email,
    cart,
    discountCode,
    discountLabel,
    discountMinor,
    lines: checkout.lines.map((l) => ({
      title: l.title,
      quantity: l.quantity,
      priceMinor: l.priceMinor,
    })),
    totalMinor: checkout.totalMinor,
    customer: checkout.customer,
  });
}
