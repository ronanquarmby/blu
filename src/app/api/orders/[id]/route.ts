import { NextResponse } from "next/server";
import { getOrder } from "@/lib/orders/store";

type Props = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Props) {
  const { id } = await params;
  const order = getOrder(id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Public lookup returns limited fields (no full PII dump in future hardening).
  return NextResponse.json({
    id: order.id,
    reference: order.reference,
    status: order.status,
    totalMinor: order.totalMinor,
    currency: order.currency,
    createdAt: order.createdAt,
    lines: order.lines.map((l) => ({
      productName: l.productName,
      quantity: l.quantity,
      lineTotalMinor: l.lineTotalMinor,
    })),
  });
}
