import { DiscountType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export type DiscountEvalContext = {
  /** Email from logged-in customer session. */
  sessionEmail?: string | null;
  /** True when the session customer has a registered account. */
  isRegistered?: boolean;
  /**
   * Admin / recovery only: evaluate against a known customer email without a
   * storefront session (e.g. attaching a code to an abandoned-cart email).
   */
  bypassLoginCheck?: boolean;
  /** Checkout / validate email (also used for once-per-customer checks). */
  customerEmail?: string | null;
  customerId?: string | null;
};

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function parseAllowedEmails(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((e) => (typeof e === "string" ? normalizeEmail(e) : ""))
    .filter(Boolean);
}

function resolveEvalEmail(context: DiscountEvalContext) {
  if (context.sessionEmail) return normalizeEmail(context.sessionEmail);
  if (context.customerEmail) return normalizeEmail(context.customerEmail);
  return "";
}

export async function listDiscounts() {
  return prisma.discount.findMany({ orderBy: { createdAt: "desc" } });
}

export async function createDiscount(data: {
  code: string;
  type: DiscountType;
  valueMinor?: number | null;
  valuePercent?: number | null;
  minSubtotalMinor?: number | null;
  usageLimit?: number | null;
  startsAt?: Date | null;
  endsAt?: Date | null;
  active?: boolean;
  allowedEmails?: string[] | null;
  oncePerCustomer?: boolean;
}) {
  const allowedEmails = parseAllowedEmails(data.allowedEmails ?? []);
  return prisma.discount.create({
    data: {
      code: data.code.trim().toUpperCase(),
      type: data.type,
      valueMinor: data.valueMinor ?? undefined,
      valuePercent: data.valuePercent ?? undefined,
      minSubtotalMinor: data.minSubtotalMinor ?? undefined,
      usageLimit: data.usageLimit ?? undefined,
      startsAt: data.startsAt ?? undefined,
      endsAt: data.endsAt ?? undefined,
      active: data.active ?? true,
      allowedEmails,
      oncePerCustomer: data.oncePerCustomer ?? true,
    },
  });
}

export async function updateDiscount(
  id: string,
  data: Prisma.DiscountUpdateInput,
) {
  return prisma.discount.update({ where: { id }, data });
}

export async function setDiscountActive(id: string, active: boolean) {
  return prisma.discount.update({
    where: { id },
    data: { active },
  });
}

export async function deleteDiscount(id: string) {
  return prisma.discount.delete({ where: { id } });
}

export async function evaluateDiscountCode(
  code: string,
  subtotalMinor: number,
  context: DiscountEvalContext = {},
) {
  const discount = await prisma.discount.findUnique({
    where: { code: code.trim().toUpperCase() },
  });
  if (!discount || !discount.active) return { ok: false as const, error: "Invalid code" };
  const now = new Date();
  if (discount.startsAt && discount.startsAt > now) {
    return { ok: false as const, error: "Code not active yet" };
  }
  if (discount.endsAt && discount.endsAt < now) {
    return { ok: false as const, error: "Code expired" };
  }
  if (discount.usageLimit != null && discount.usedCount >= discount.usageLimit) {
    return { ok: false as const, error: "Code usage limit reached" };
  }
  if (discount.minSubtotalMinor != null && subtotalMinor < discount.minSubtotalMinor) {
    return { ok: false as const, error: "Order below minimum for this code" };
  }

  const allowedEmails = parseAllowedEmails(discount.allowedEmails);
  if (allowedEmails.length > 0) {
    if (context.bypassLoginCheck) {
      const email = context.customerEmail ? normalizeEmail(context.customerEmail) : "";
      if (!email || !allowedEmails.includes(email)) {
        return {
          ok: false as const,
          error: "This code is not available for this customer",
        };
      }
    } else {
      const sessionEmail = context.sessionEmail
        ? normalizeEmail(context.sessionEmail)
        : "";
      if (!sessionEmail) {
        return {
          ok: false as const,
          error: "Sign in with your registered account to use this code",
        };
      }
      if (!context.isRegistered) {
        return {
          ok: false as const,
          error: "This code is only for registered customers",
        };
      }
      if (!allowedEmails.includes(sessionEmail)) {
        return {
          ok: false as const,
          error: "This code is not available on your account",
        };
      }
    }
  }

  const oncePerCustomer = discount.oncePerCustomer !== false;
  if (oncePerCustomer) {
    const email = resolveEvalEmail(context);
    if (!email) {
      return {
        ok: false as const,
        error: "Enter your email (or sign in) to use this code",
      };
    }
    const prior = await prisma.discountRedemption.findUnique({
      where: {
        discountId_email: {
          discountId: discount.id,
          email,
        },
      },
    });
    if (prior) {
      return {
        ok: false as const,
        error: "This code has already been used with this email",
      };
    }
  }

  // Discount applies to product subtotal only — never to shipping.
  let amountMinor = 0;
  if (discount.type === DiscountType.PERCENTAGE) {
    amountMinor = Math.round(subtotalMinor * ((discount.valuePercent ?? 0) / 100));
  } else if (discount.type === DiscountType.FIXED_AMOUNT) {
    amountMinor = Math.min(subtotalMinor, discount.valueMinor ?? 0);
  } else if (discount.type === DiscountType.FREE_SHIPPING) {
    // Shipping is configured separately; product prices are unchanged.
    amountMinor = 0;
  }

  amountMinor = Math.min(Math.max(0, amountMinor), subtotalMinor);

  return { ok: true as const, discount, amountMinor };
}

export async function recordDiscountUsage(input: {
  code: string;
  email?: string | null;
  customerId?: string | null;
  orderId?: string | null;
}) {
  const normalized = input.code.trim().toUpperCase();
  if (!normalized) return;

  const discount = await prisma.discount.findUnique({ where: { code: normalized } });
  if (!discount) return;

  const email = input.email ? normalizeEmail(input.email) : "";

  await prisma.$transaction(async (tx) => {
    await tx.discount.update({
      where: { id: discount.id },
      data: { usedCount: { increment: 1 } },
    });

    if (email) {
      await tx.discountRedemption.upsert({
        where: {
          discountId_email: {
            discountId: discount.id,
            email,
          },
        },
        create: {
          discountId: discount.id,
          email,
          customerId: input.customerId ?? undefined,
          orderId: input.orderId ?? undefined,
        },
        update: {
          customerId: input.customerId ?? undefined,
          orderId: input.orderId ?? undefined,
        },
      });
    }
  });
}

/** Resolve storefront eligibility from the current customer session. */
export async function discountContextFromSession() {
  const { getCustomerSession } = await import("@/lib/customer/session");
  const session = await getCustomerSession();
  if (!session) {
    return {
      sessionEmail: null as string | null,
      isRegistered: false,
      customerId: null as string | null,
    };
  }
  const customer = await prisma.customer.findUnique({
    where: { id: session.customerId },
    select: { id: true, email: true, passwordHash: true },
  });
  return {
    sessionEmail: customer?.email ?? session.email,
    isRegistered: Boolean(customer?.passwordHash),
    customerId: customer?.id ?? session.customerId,
  };
}
