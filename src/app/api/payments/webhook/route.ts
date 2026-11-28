import { NextResponse } from "next/server";
import { getOrder, updateOrderStatus } from "@/lib/orders/store";

/**
 * Payment webhook foundation.
 * Verify signatures with the configured provider before trusting events.
 */
export async function POST(request: Request) {
  const signature = request.headers.get("x-blu-signature") ?? "";
  const payload = await request.text();

  if (process.env.PAYMENT_WEBHOOK_SECRET) {
    // Placeholder verification — replace with provider-specific HMAC validation.
    if (signature !== process.env.PAYMENT_WEBHOOK_SECRET) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  } else if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Webhook secret not configured" },
      { status: 503 },
    );
  }

  let body: { orderId?: string; paymentId?: string; status?: string };
  try {
    body = JSON.parse(payload);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = getOrder(body.orderId);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Idempotent: paid stays paid.
  if (order.status === "paid" && body.status === "succeeded") {
    return NextResponse.json({ ok: true, order });
  }

  const status =
    body.status === "succeeded"
      ? "paid"
      : body.status === "failed"
        ? "failed"
        : order.status;

  const updated = updateOrderStatus(order.id, status, {
    provider: order.payment?.provider ?? "webhook",
    paymentId: body.paymentId ?? order.payment?.paymentId ?? "unknown",
    status: body.status ?? "unknown",
  });

  return NextResponse.json({ ok: true, order: updated });
}
