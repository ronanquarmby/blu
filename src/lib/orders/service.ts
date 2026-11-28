import {
  FinancialStatus,
  FulfillmentStatus,
  InvoiceStatus,
  OrderChannel,
  OrderStatus,
  PaymentMethod,
  Prisma,
} from "@prisma/client";
import { prisma } from "@/lib/db";
import { issueInvoiceForOrder } from "@/lib/invoices/service";

export type ManualOrderLineInput = {
  variantId?: string | null;
  title: string;
  variantTitle?: string | null;
  sku?: string | null;
  quantity: number;
  priceMinor: number;
  isCustom?: boolean;
};

export type CreateManualOrderInput = {
  channel?: OrderChannel;
  status?: OrderStatus;
  email: string;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  customerId?: string | null;
  note?: string | null;
  internalNote?: string | null;
  shippingMinor?: number;
  discountMinor?: number;
  discountCode?: string | null;
  shippingMethod?: string | null;
  shippingAddress?: Prisma.InputJsonValue;
  billingAddress?: Prisma.InputJsonValue;
  lines: ManualOrderLineInput[];
  createdById?: string | null;
  issueInvoice?: boolean;
};

function lineTotal(qty: number, priceMinor: number) {
  return qty * priceMinor;
}

export async function createManualOrder(input: CreateManualOrderInput) {
  if (!input.lines.length) throw new Error("Order requires at least one line");

  const subtotalMinor = input.lines.reduce(
    (sum, line) => sum + lineTotal(line.quantity, line.priceMinor),
    0,
  );
  const shippingMinor = input.shippingMinor ?? 0;
  const discountMinor = input.discountMinor ?? 0;
  const taxMinor = 0;
  const totalMinor = Math.max(0, subtotalMinor + shippingMinor - discountMinor + taxMinor);

  const isDraft = input.status === OrderStatus.DRAFT;
  const reference = `BLU-${Date.now().toString(36).toUpperCase()}`;

  const order = await prisma.$transaction(async (tx) => {
    let customerId = input.customerId ?? null;
    if (!customerId && input.email) {
      const existing = await tx.customer.findUnique({ where: { email: input.email } });
      if (existing) {
        customerId = existing.id;
        await tx.customer.update({
          where: { id: existing.id },
          data: {
            phone: input.phone ?? existing.phone,
            firstName: input.firstName?.trim() || existing.firstName,
            lastName: input.lastName?.trim() || existing.lastName,
          },
        });
      } else {
        const created = await tx.customer.create({
          data: {
            email: input.email,
            phone: input.phone ?? undefined,
            firstName: input.firstName?.trim() || undefined,
            lastName: input.lastName?.trim() || undefined,
          },
        });
        customerId = created.id;
      }
    }

    const shippingJson = (input.shippingAddress ?? null) as {
      line1?: string;
      line2?: string | null;
      unitNumber?: string | null;
      city?: string;
      province?: string;
      postalCode?: string;
      country?: string;
    } | null;

    if (customerId && shippingJson?.line1 && shippingJson.city && shippingJson.province && shippingJson.postalCode) {
      const existingAddress = await tx.customerAddress.findFirst({
        where: { customerId, isDefault: true },
      });
      const addressData = {
        label: "Shipping",
        line1: shippingJson.line1,
        line2: shippingJson.line2 ?? null,
        unitNumber: shippingJson.unitNumber ?? null,
        city: shippingJson.city,
        province: shippingJson.province,
        postalCode: shippingJson.postalCode,
        country: shippingJson.country || "ZA",
        isDefault: true,
      };
      if (existingAddress) {
        await tx.customerAddress.update({
          where: { id: existingAddress.id },
          data: addressData,
        });
      } else {
        await tx.customerAddress.create({
          data: { customerId, ...addressData },
        });
      }
    }

    const created = await tx.order.create({
      data: {
        reference,
        channel: input.channel ?? OrderChannel.ADMIN,
        status: input.status ?? OrderStatus.PENDING_PAYMENT,
        financialStatus: isDraft ? FinancialStatus.PENDING : FinancialStatus.PENDING,
        fulfillmentStatus: FulfillmentStatus.UNFULFILLED,
        subtotalMinor,
        shippingMinor,
        discountMinor,
        taxMinor,
        totalMinor,
        discountCode: input.discountCode ?? undefined,
        shippingMethod: input.shippingMethod ?? undefined,
        customerId: customerId ?? undefined,
        email: input.email,
        phone: input.phone ?? undefined,
        shippingAddress: input.shippingAddress,
        billingAddress: input.billingAddress,
        note: input.note ?? undefined,
        internalNote: input.internalNote ?? undefined,
        createdById: input.createdById ?? undefined,
        lines: {
          create: input.lines.map((line) => ({
            variantId: line.variantId || undefined,
            title: line.title,
            variantTitle: line.variantTitle ?? undefined,
            sku: line.sku ?? undefined,
            quantity: line.quantity,
            priceMinor: line.priceMinor,
            totalMinor: lineTotal(line.quantity, line.priceMinor),
            isCustom: Boolean(line.isCustom),
          })),
        },
        events: {
          create: {
            staffId: input.createdById ?? undefined,
            type: isDraft ? "draft_created" : "order_created",
            message: isDraft ? "Draft order created" : "Order created from admin",
          },
        },
      },
      include: { lines: true, invoices: true },
    });

    if (input.issueInvoice && !isDraft) {
      const setting = await tx.storeSetting.findUnique({ where: { key: "company" } });
      const company = (setting?.value ?? {}) as {
        invoicePrefix?: string;
        nextInvoiceSequence?: number;
      };
      const prefix = company.invoicePrefix ?? "INV";
      const seq = company.nextInvoiceSequence ?? 1;
      const number = `${prefix}-${String(seq).padStart(5, "0")}`;

      await tx.invoice.create({
        data: {
          number,
          orderId: created.id,
          customerId: customerId ?? undefined,
          status: InvoiceStatus.ISSUED,
          subtotalMinor,
          taxMinor,
          totalMinor,
          amountDueMinor: totalMinor,
          issuedAt: new Date(),
          dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });

      await tx.storeSetting.upsert({
        where: { key: "company" },
        update: {
          value: {
            ...(typeof setting?.value === "object" && setting.value ? setting.value : {}),
            invoicePrefix: prefix,
            nextInvoiceSequence: seq + 1,
          },
        },
        create: {
          key: "company",
          value: {
            legalName: "Blu",
            invoicePrefix: prefix,
            nextInvoiceSequence: seq + 1,
          },
        },
      });
    }

    return created;
  });

  return prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: {
      lines: true,
      invoices: true,
      payments: true,
      events: { orderBy: { createdAt: "desc" } },
      customer: true,
      fulfillments: true,
    },
  });
}

export async function markOrderPaid(opts: {
  orderId: string;
  amountMinor: number;
  method: PaymentMethod;
  note?: string;
  staffId?: string;
  providerRef?: string;
}) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUniqueOrThrow({
      where: { id: opts.orderId },
      include: { payments: true, invoices: true },
    });

    await tx.payment.create({
      data: {
        orderId: order.id,
        amountMinor: opts.amountMinor,
        method: opts.method,
        note: opts.note,
        recordedById: opts.staffId,
        providerRef: opts.providerRef,
        status: "recorded",
      },
    });

    const paidSoFar =
      order.payments.reduce((s, p) => s + p.amountMinor, 0) + opts.amountMinor;
    const fullyPaid = paidSoFar >= order.totalMinor;

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        financialStatus: fullyPaid ? FinancialStatus.PAID : FinancialStatus.PARTIALLY_PAID,
        status: fullyPaid
          ? order.status === OrderStatus.PENDING_PAYMENT || order.status === OrderStatus.DRAFT
            ? OrderStatus.PAID
            : order.status
          : OrderStatus.PARTIALLY_PAID,
        paidAt: fullyPaid ? new Date() : order.paidAt,
        events: {
          create: {
            staffId: opts.staffId,
            type: "payment_recorded",
            message: fullyPaid ? "Order marked paid" : "Partial payment recorded",
            meta: { amountMinor: opts.amountMinor, method: opts.method },
          },
        },
      },
    });

    for (const invoice of order.invoices) {
      if (invoice.status === InvoiceStatus.VOID) continue;
      await tx.invoice.update({
        where: { id: invoice.id },
        data: {
          status: fullyPaid ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID,
          amountDueMinor: Math.max(0, invoice.totalMinor - paidSoFar),
          paidAt: fullyPaid ? new Date() : invoice.paidAt,
        },
      });
    }

    return updated;
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  staffId?: string,
) {
  return prisma.order.update({
    where: { id: orderId },
    data: {
      status,
      cancelledAt: status === OrderStatus.CANCELLED ? new Date() : undefined,
      financialStatus:
        status === OrderStatus.REFUNDED ? FinancialStatus.REFUNDED : undefined,
      events: {
        create: {
          staffId,
          type: "status_changed",
          message: `Status set to ${status}`,
        },
      },
    },
  });
}

/** Persist a paid/pending storefront checkout into admin Orders. */
export async function createOnlineOrder(input: {
  email: string;
  phone?: string | null;
  customerId?: string | null;
  discountMinor?: number;
  shippingMinor?: number;
  discountCode?: string | null;
  shippingMethod?: string | null;
  shippingAddress?: Prisma.InputJsonValue;
  billingAddress?: Prisma.InputJsonValue;
  lines: ManualOrderLineInput[];
  paid?: boolean;
  idempotencyKey?: string | null;
  payment?: {
    amountMinor: number;
    method?: PaymentMethod;
    providerRef?: string;
    note?: string;
  };
}) {
  if (input.idempotencyKey) {
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey: input.idempotencyKey },
      include: {
        lines: true,
        invoices: true,
        payments: true,
        events: true,
        customer: true,
        fulfillments: true,
      },
    });
    if (existing) return existing;
  }

  const order = await createManualOrder({
    channel: OrderChannel.ONLINE,
    status: input.paid ? OrderStatus.PAID : OrderStatus.PENDING_PAYMENT,
    email: input.email,
    phone: input.phone,
    customerId: input.customerId,
    discountMinor: input.discountMinor ?? 0,
    shippingMinor: input.shippingMinor ?? 0,
    discountCode: input.discountCode,
    shippingMethod: input.shippingMethod,
    shippingAddress: input.shippingAddress,
    billingAddress: input.billingAddress,
    lines: input.lines,
    issueInvoice: false,
  });

  if (input.idempotencyKey) {
    await prisma.order.update({
      where: { id: order.id },
      data: { idempotencyKey: input.idempotencyKey },
    });
  }

  if (input.paid && input.payment) {
    await markOrderPaid({
      orderId: order.id,
      amountMinor: input.payment.amountMinor,
      method: input.payment.method ?? PaymentMethod.GATEWAY,
      providerRef: input.payment.providerRef,
      note: input.payment.note ?? "Online checkout payment",
    });
  } else if (input.paid) {
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: OrderStatus.PAID,
        financialStatus: FinancialStatus.PAID,
        paidAt: new Date(),
      },
    });
  }

  try {
    await issueInvoiceForOrder({ orderId: order.id });
  } catch (error) {
    console.error("[orders] Failed to auto-issue invoice", error);
  }

  return prisma.order.findUniqueOrThrow({
    where: { id: order.id },
    include: {
      lines: true,
      invoices: true,
      payments: true,
      events: { orderBy: { createdAt: "desc" } },
      customer: true,
      fulfillments: true,
    },
  });
}
