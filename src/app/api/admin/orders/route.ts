import { NextResponse } from "next/server";
import { OrderChannel, OrderStatus } from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { createManualOrder } from "@/lib/orders/service";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const order = await createManualOrder({
      email: String(body.email ?? "").trim(),
      phone: body.phone,
      firstName: body.firstName ? String(body.firstName).trim() : null,
      lastName: body.lastName ? String(body.lastName).trim() : null,
      channel: (body.channel as OrderChannel) ?? OrderChannel.ADMIN,
      status: (body.status as OrderStatus) ?? OrderStatus.PENDING_PAYMENT,
      note: body.note,
      shippingMinor: Number(body.shippingMinor) || 0,
      discountMinor: Number(body.discountMinor) || 0,
      discountCode: body.discountCode,
      shippingMethod: body.shippingMethod,
      shippingAddress: body.shippingAddress ?? undefined,
      billingAddress: body.billingAddress ?? undefined,
      issueInvoice: Boolean(body.issueInvoice),
      createdById: session.staff.id,
      lines: Array.isArray(body.lines)
        ? body.lines.map((l: {
            variantId?: string;
            title: string;
            sku?: string;
            quantity: number;
            priceMinor: number;
            isCustom?: boolean;
          }) => ({
            variantId: l.variantId,
            title: String(l.title),
            sku: l.sku,
            quantity: Number(l.quantity) || 1,
            priceMinor: Number(l.priceMinor) || 0,
            isCustom: Boolean(l.isCustom),
          }))
        : [],
    });
    return NextResponse.json({ order }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create order" },
      { status: 400 },
    );
  }
}
