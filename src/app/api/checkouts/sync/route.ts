import { NextResponse } from "next/server";
import { validateCart } from "@/lib/cart/validate";
import { getAllProducts } from "@/lib/catalogue";
import { upsertOpenCheckout } from "@/lib/checkouts/service";
import { getCustomerSession } from "@/lib/customer/session";
import type { CartState } from "@/lib/cart/types";

/**
 * Storefront sync: persists the open cart so admins can see abandoned checkouts.
 * Called when a logged-in customer has items, or a guest has entered an email.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const cart = body.cart as CartState | undefined;
    if (!cart || !Array.isArray(cart.lines) || cart.lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const session = await getCustomerSession();
    const email =
      (typeof body.email === "string" && body.email.trim()) ||
      session?.customer.email ||
      null;

    if (!email && !session?.customer.id) {
      return NextResponse.json(
        { error: "Email or signed-in customer required to track checkout" },
        { status: 400 },
      );
    }

    const catalogue = await getAllProducts();
    const validated = validateCart(cart, catalogue);
    if (validated.lines.length === 0) {
      return NextResponse.json({ error: "Cart has no valid lines" }, { status: 400 });
    }

    const checkout = await upsertOpenCheckout({
      token: typeof body.token === "string" ? body.token : undefined,
      email,
      customerId: session?.customer.id ?? undefined,
      discountCode: typeof body.discountCode === "string" ? body.discountCode : undefined,
      shippingMinor: typeof body.shippingMinor === "number" ? body.shippingMinor : 0,
      cartPayload: cart,
      lines: validated.lines.map((line) => ({
        title: line.productName,
        sku: line.productId,
        quantity: line.quantity,
        priceMinor: Math.round(line.lineTotalMinor / Math.max(1, line.quantity)),
      })),
    });

    return NextResponse.json({
      checkout: {
        id: checkout.id,
        token: checkout.token,
        status: checkout.status,
        totalMinor: checkout.totalMinor,
        email: checkout.email,
      },
    });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to sync checkout" },
      { status: 400 },
    );
  }
}
