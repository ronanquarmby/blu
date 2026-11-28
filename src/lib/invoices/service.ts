import { InvoiceStatus, OrderStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type CompanyBanking = {
  bankName?: string | null;
  accountName?: string | null;
  accountNumber?: string | null;
  branchCode?: string | null;
  accountType?: string | null;
  swiftCode?: string | null;
};

export type CompanyProfile = {
  legalName?: string;
  tradingName?: string;
  vatNumber?: string | null;
  address?: string | null;
  email?: string | null;
  phone?: string | null;
  invoicePrefix?: string;
  nextInvoiceSequence?: number;
  /** EFT details shown on invoices. Fill in Company & invoices settings. */
  banking?: CompanyBanking;
};

export async function getCompanyProfile(): Promise<CompanyProfile> {
  const setting = await prisma.storeSetting.findUnique({ where: { key: "company" } });
  return (setting?.value ?? {}) as CompanyProfile;
}

export async function issueInvoiceForOrder(opts: {
  orderId: string;
  staffId?: string | null;
}) {
  const order = await prisma.order.findUniqueOrThrow({
    where: { id: opts.orderId },
    include: { invoices: true },
  });

  const existing = order.invoices.find((inv) => inv.status !== InvoiceStatus.VOID);
  if (existing) return existing;

  const setting = await prisma.storeSetting.findUnique({ where: { key: "company" } });
  const company = (setting?.value ?? {}) as CompanyProfile;
  const prefix = company.invoicePrefix ?? "INV";
  const seq = company.nextInvoiceSequence ?? 1;
  const number = `${prefix}-${String(seq).padStart(5, "0")}`;

  return prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: {
        number,
        orderId: order.id,
        customerId: order.customerId ?? undefined,
        status: InvoiceStatus.ISSUED,
        subtotalMinor: order.subtotalMinor,
        taxMinor: order.taxMinor,
        totalMinor: order.totalMinor,
        amountDueMinor:
          order.financialStatus === "PAID" || order.financialStatus === "REFUNDED"
            ? 0
            : order.totalMinor,
        issuedAt: new Date(),
        dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        paidAt:
          order.financialStatus === "PAID" || order.financialStatus === "REFUNDED"
            ? order.paidAt ?? new Date()
            : undefined,
      },
    });

    await tx.storeSetting.upsert({
      where: { key: "company" },
      update: {
        value: {
          ...(typeof setting?.value === "object" && setting.value
            ? (setting.value as object)
            : {}),
          invoicePrefix: prefix,
          nextInvoiceSequence: seq + 1,
        } as Prisma.InputJsonValue,
      },
      create: {
        key: "company",
        value: {
          legalName: company.legalName ?? "Blu",
          invoicePrefix: prefix,
          nextInvoiceSequence: seq + 1,
        },
      },
    });

    await tx.orderEvent.create({
      data: {
        orderId: order.id,
        staffId: opts.staffId ?? undefined,
        type: "invoice_issued",
        message: `Invoice ${number} issued`,
      },
    });

    return created;
  });
}

function customerAddressToJson(address: {
  line1: string;
  line2: string | null;
  unitNumber: string | null;
  city: string;
  province: string;
  postalCode: string;
  country: string;
}) {
  return {
    line1: address.line1,
    line2: address.line2,
    unitNumber: address.unitNumber,
    city: address.city,
    province: address.province,
    postalCode: address.postalCode,
    country: address.country,
  };
}

export async function getInvoiceDocument(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: {
      customer: true,
      order: {
        include: {
          lines: true,
          customer: {
            include: {
              addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }], take: 1 },
            },
          },
          payments: { orderBy: { createdAt: "desc" } },
        },
      },
    },
  });
  if (!invoice) return null;
  const company = await getCompanyProfile();

  // Older manual orders may lack order.shippingAddress while the customer profile has one.
  const fallbackAddress = invoice.order.customer?.addresses[0]
    ? customerAddressToJson(invoice.order.customer.addresses[0])
    : null;
  const order = {
    ...invoice.order,
    shippingAddress: invoice.order.shippingAddress ?? fallbackAddress,
    billingAddress: invoice.order.billingAddress ?? invoice.order.shippingAddress ?? fallbackAddress,
  };

  return { invoice: { ...invoice, order }, company };
}

/** Issue invoices for non-draft orders that do not have one yet. */
export async function backfillMissingInvoices(limit = 100) {
  const orders = await prisma.order.findMany({
    where: {
      status: { not: OrderStatus.DRAFT },
      invoices: { none: {} },
    },
    select: { id: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  let created = 0;
  for (const order of orders) {
    try {
      await issueInvoiceForOrder({ orderId: order.id });
      created += 1;
    } catch (error) {
      console.error("[invoices] Backfill failed for", order.id, error);
    }
  }
  return { scanned: orders.length, created };
}
