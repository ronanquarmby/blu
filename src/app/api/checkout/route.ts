import { NextResponse } from "next/server";
import { validateCart } from "@/lib/cart/validate";
import { getAllProducts } from "@/lib/catalogue";
import {
  findOrLinkGuestCustomer,
  registerCustomer,
  upsertCustomerShippingAddress,
} from "@/lib/customer/auth";
import {
  CUSTOMER_COOKIE,
  customerCookieOptions,
  encodeCustomerSession,
  getCustomerSession,
} from "@/lib/customer/session";
import { completeCheckoutByToken } from "@/lib/checkouts/service";
import {
  discountContextFromSession,
  evaluateDiscountCode,
  recordDiscountUsage,
} from "@/lib/discounts/service";
import { sendOrderConfirmation } from "@/lib/email/send";
import { createOnlineOrder } from "@/lib/orders/service";
import { createOrder, patchOrder, updateOrderStatus } from "@/lib/orders/store";
import {
  checkoutPayloadSchema,
  getPaymentProvider,
} from "@/lib/payments/provider";
import { getShippingQuotes } from "@/lib/shipping";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout payload", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const catalogue = await getAllProducts();
    const cart = validateCart(parsed.data.cart, catalogue);
    if (cart.lines.length === 0) {
      return NextResponse.json({ error: "Cart is empty or invalid." }, { status: 400 });
    }

    const session = await getCustomerSession();
    let customerId = session?.customer.id ?? null;
    let setSessionCookie = false;

    if (!customerId && parsed.data.customer.createAccount) {
      const password = parsed.data.customer.password?.trim() ?? "";
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Choose a password of at least 8 characters to create an account." },
          { status: 400 },
        );
      }
      const registered = await registerCustomer({
        email: parsed.data.customer.email,
        password,
        firstName: parsed.data.customer.firstName,
        lastName: parsed.data.customer.lastName,
        phone: parsed.data.customer.phone || undefined,
      });
      customerId = registered.id;
      setSessionCookie = true;
    }

    const linked = await findOrLinkGuestCustomer({
      email: parsed.data.customer.email,
      firstName: parsed.data.customer.firstName,
      lastName: parsed.data.customer.lastName,
      phone: parsed.data.customer.phone || undefined,
      customerId,
    });
    customerId = linked.id;
    await upsertCustomerShippingAddress(customerId, parsed.data.shipping);

    let discountMinor = 0;
    let discountLabel: string | null = null;
    const requestedCode = parsed.data.discountCode?.trim() ?? "";
    if (requestedCode) {
      const discountContext = await discountContextFromSession();
      const evaluated = await evaluateDiscountCode(requestedCode, cart.subtotalMinor, {
        ...discountContext,
        customerEmail: parsed.data.customer.email,
        customerId: customerId ?? discountContext.customerId,
      });
      if (!evaluated.ok) {
        return NextResponse.json({ error: evaluated.error }, { status: 400 });
      }
      discountMinor = evaluated.amountMinor;
      discountLabel = evaluated.discount.code;
    }
    const shippingQuotes = await getShippingQuotes({
      address: {
        country: parsed.data.shipping.country || "ZA",
        line1: parsed.data.shipping.line1,
        line2: parsed.data.shipping.line2 || undefined,
        city: parsed.data.shipping.city,
        province: parsed.data.shipping.province,
        postalCode: parsed.data.shipping.postalCode,
      },
      subtotalMinor: cart.subtotalMinor,
      items: cart.lines.map((line) => ({
        sku: line.productSlug,
        quantity: line.quantity,
        priceMinor: line.unitPriceMinor,
      })),
    });

    const selectedShipping =
      shippingQuotes.find((quote) => quote.id === parsed.data.shippingMethodId) ?? null;

    if (shippingQuotes.length > 0 && !selectedShipping) {
      return NextResponse.json(
        { error: "Please choose a valid shipping option." },
        { status: 400 },
      );
    }

    const shippingMinor = selectedShipping?.priceMinor ?? 0;
    const totalMinor = Math.max(cart.subtotalMinor - discountMinor + shippingMinor, 0);
    const idempotencyKey =
      request.headers.get("Idempotency-Key") ?? `auto_${Date.now()}_${cart.subtotalMinor}`;

    const created = createOrder({
      payload: parsed.data,
      cart,
      idempotencyKey,
      customerId,
    });

    const order =
      patchOrder(created.id, {
        discountMinor,
        shippingMinor,
        totalMinor,
      }) ?? created;

    if (requestedCode) {
      await recordDiscountUsage({
        code: requestedCode,
        email: parsed.data.customer.email,
        customerId,
      });
    }

    const provider = getPaymentProvider();
    const payment = await provider.createPayment({
      orderId: order.id,
      amountMinor: order.totalMinor,
      currency: order.currency,
      customerEmail: order.customer.email,
      metadata: { reference: order.reference },
    });

    const updated =
      updateOrderStatus(
        order.id,
        payment.status === "succeeded" ? "paid" : "pending_payment",
        {
          provider: payment.provider,
          paymentId: payment.paymentId,
          status: payment.status,
        },
      ) ?? order;

    const paid = payment.status === "succeeded";
    const billing = parsed.data.billingSameAsShipping
      ? parsed.data.shipping
      : (parsed.data.billing ?? parsed.data.shipping);

    let dbOrder = null;
    try {
      dbOrder = await createOnlineOrder({
        email: parsed.data.customer.email,
        phone: parsed.data.customer.phone || null,
        customerId,
        discountMinor,
        discountCode: requestedCode || null,
        shippingMinor,
        shippingMethod: selectedShipping?.name || parsed.data.shippingMethodId,
        shippingAddress: parsed.data.shipping,
        billingAddress: billing,
        lines: cart.lines.map((line) => ({
          title: line.productName,
          variantId: line.variantId,
          variantTitle: line.variantTitle,
          sku: line.sku || line.productSlug,
          quantity: line.quantity,
          priceMinor: Math.round(line.lineTotalMinor / Math.max(line.quantity, 1)),
        })),
        paid,
        idempotencyKey,
        payment: paid
          ? {
              amountMinor: totalMinor,
              providerRef: payment.paymentId,
              note: `Provider: ${payment.provider}`,
            }
          : undefined,
      });
    } catch (persistError) {
      console.error("[checkout] Failed to persist admin order", persistError);
    }

    try {
      await completeCheckoutByToken(parsed.data.checkoutToken);
    } catch (checkoutError) {
      console.error("[checkout] Failed to complete checkout token", checkoutError);
    }

    try {
      await sendOrderConfirmation({
        to: parsed.data.customer.email,
        firstName: parsed.data.customer.firstName,
        lastName: parsed.data.customer.lastName,
        orderNumber: dbOrder?.number ?? updated.reference,
        reference: dbOrder?.reference ?? updated.reference,
        totalMinor: dbOrder?.totalMinor ?? updated.totalMinor,
        lines: (dbOrder?.lines ?? cart.lines).map((line) =>
          "title" in line
            ? {
                title: line.title,
                quantity: line.quantity,
                totalMinor: "totalMinor" in line ? line.totalMinor : undefined,
              }
            : {
                title: line.productName,
                quantity: line.quantity,
                totalMinor: line.lineTotalMinor,
              },
        ),
      });
    } catch (emailError) {
      console.error("[checkout] Order confirmation email failed", emailError);
    }

    if (process.env.ORDER_EMAIL_WEBHOOK_URL) {
      try {
        await fetch(process.env.ORDER_EMAIL_WEBHOOK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "order.confirmation",
            order: updated,
            dbOrderId: dbOrder?.id,
          }),
        });
      } catch {
        // Non-blocking email hook
      }
    }

    const response = NextResponse.json({
      order: {
        ...updated,
        id: dbOrder?.id ?? updated.id,
        number: dbOrder?.number,
        reference: dbOrder?.reference ?? updated.reference,
      },
      payment,
      discountLabel,
      customerId,
    });

    if (setSessionCookie && customerId) {
      response.cookies.set(
        CUSTOMER_COOKIE,
        encodeCustomerSession({
          customerId,
          email: parsed.data.customer.email.trim().toLowerCase(),
        }),
        customerCookieOptions(),
      );
    }

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Checkout failed. Please retry.",
      },
      { status: 500 },
    );
  }
}
