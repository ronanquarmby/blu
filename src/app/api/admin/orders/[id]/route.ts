import { NextResponse } from "next/server";
import {
  FinancialStatus,
  FulfillmentStatus,
  OrderStatus,
  PaymentMethod,
} from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";
import {
  sendInvoiceEmail,
  sendRefundEmail,
  sendShippedEmail,
} from "@/lib/email/send";
import { issueInvoiceForOrder } from "@/lib/invoices/service";
import { markOrderPaid, updateOrderStatus } from "@/lib/orders/service";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      lines: true,
      payments: true,
      invoices: true,
      events: { orderBy: { createdAt: "desc" } },
      fulfillments: true,
      customer: true,
    },
  });
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const action = String(body.action ?? "");

  try {
    if (action === "mark_paid") {
      await markOrderPaid({
        orderId: id,
        amountMinor: Number(body.amountMinor) || 0,
        method: (body.method as PaymentMethod) ?? PaymentMethod.EFT,
        note: body.note,
        staffId: session.staff.id,
      });
    } else if (action === "ship" || action === "fulfill") {
      const carrier = String(body.carrier ?? "").trim() || null;
      const trackingNumber = String(body.trackingNumber ?? "").trim() || null;
      const trackingUrl = String(body.trackingUrl ?? "").trim() || null;
      const message = String(body.message ?? "").trim() || null;

      const shipped = await prisma.$transaction(async (tx) => {
        await tx.fulfillment.create({
          data: {
            orderId: id,
            status: "fulfilled",
            shippedAt: new Date(),
            carrier: carrier ?? undefined,
            trackingNumber: trackingNumber ?? undefined,
            trackingUrl: trackingUrl ?? undefined,
          },
        });
        return tx.order.update({
          where: { id },
          data: {
            fulfillmentStatus: FulfillmentStatus.FULFILLED,
            status: OrderStatus.FULFILLED,
            events: {
              create: {
                staffId: session.staff.id,
                type: "shipped",
                message: trackingNumber
                  ? `Order shipped${carrier ? ` via ${carrier}` : ""} · ${trackingNumber}`
                  : "Order marked shipped / fulfilled",
                meta: { carrier, trackingNumber, trackingUrl, message },
              },
            },
          },
          include: { lines: true, customer: true },
        });
      });

      const emailResult = await sendShippedEmail({
        to: shipped.email,
        firstName: shipped.customer?.firstName,
        lastName: shipped.customer?.lastName,
        orderNumber: shipped.number,
        carrier,
        trackingNumber,
        trackingUrl,
        message,
        lines: shipped.lines.map((line) => ({
          title: line.title,
          quantity: line.quantity,
        })),
      });

      await prisma.orderEvent.create({
        data: {
          orderId: id,
          staffId: session.staff.id,
          type: "email_shipped",
          message: emailResult.ok
            ? emailResult.skipped
              ? "Shipping email skipped (Resend not configured)"
              : "Shipping email sent"
            : `Shipping email failed: ${emailResult.error}`,
        },
      });
    } else if (action === "complete") {
      await prisma.order.update({
        where: { id },
        data: {
          status: OrderStatus.FULFILLED,
          fulfillmentStatus: FulfillmentStatus.FULFILLED,
          events: {
            create: {
              staffId: session.staff.id,
              type: "completed",
              message: "Order marked complete",
            },
          },
        },
      });
    } else if (action === "refund") {
      const message = String(body.message ?? "").trim();
      if (!message) {
        return NextResponse.json(
          { error: "Enter a refund message for the customer email." },
          { status: 400 },
        );
      }

      const refunded = await prisma.order.update({
        where: { id },
        data: {
          status: OrderStatus.REFUNDED,
          financialStatus: FinancialStatus.REFUNDED,
          events: {
            create: {
              staffId: session.staff.id,
              type: "refunded",
              message: "Order marked refunded",
              meta: { message },
            },
          },
        },
        include: { customer: true },
      });

      const emailResult = await sendRefundEmail({
        to: refunded.email,
        firstName: refunded.customer?.firstName,
        lastName: refunded.customer?.lastName,
        orderNumber: refunded.number,
        message,
        totalMinor: refunded.totalMinor,
      });

      await prisma.orderEvent.create({
        data: {
          orderId: id,
          staffId: session.staff.id,
          type: "email_refund",
          message: emailResult.ok
            ? emailResult.skipped
              ? "Refund email skipped (Resend not configured)"
              : "Refund email sent"
            : `Refund email failed: ${emailResult.error}`,
        },
      });
    } else if (action === "cancel") {
      await updateOrderStatus(id, OrderStatus.CANCELLED, session.staff.id);
    } else if (action === "issue_invoice" || action === "send_invoice") {
      const invoice = await issueInvoiceForOrder({
        orderId: id,
        staffId: session.staff.id,
      });

      const order = await prisma.order.findUniqueOrThrow({
        where: { id },
        include: { lines: true, customer: true },
      });

      const shouldEmail = action === "send_invoice" || body.sendEmail === true;
      if (shouldEmail && invoice) {
        const emailResult = await sendInvoiceEmail({
          to: order.email,
          firstName: order.customer?.firstName,
          lastName: order.customer?.lastName,
          invoiceNumber: invoice.number,
          orderNumber: order.number,
          totalMinor: invoice.totalMinor,
          amountDueMinor: invoice.amountDueMinor,
          dueAt: invoice.dueAt,
          lines: order.lines.map((line) => ({
            title: line.title,
            quantity: line.quantity,
            totalMinor: line.totalMinor,
          })),
        });

        await prisma.invoice.update({
          where: { id: invoice.id },
          data: { sentAt: new Date() },
        });
        await prisma.orderEvent.create({
          data: {
            orderId: id,
            staffId: session.staff.id,
            type: "email_invoice",
            message: emailResult.ok
              ? emailResult.skipped
                ? "Invoice email skipped (Resend not configured)"
                : `Invoice ${invoice.number} emailed`
              : `Invoice email failed: ${emailResult.error}`,
          },
        });
      }
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        lines: true,
        payments: true,
        invoices: { orderBy: { createdAt: "desc" } },
        events: true,
        fulfillments: true,
      },
    });
    return NextResponse.json({ order });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Update failed" },
      { status: 400 },
    );
  }
}
