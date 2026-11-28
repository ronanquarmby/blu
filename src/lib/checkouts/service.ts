import { CheckoutStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { evaluateDiscountCode } from "@/lib/discounts/service";
import type { CartState } from "@/lib/cart/types";

export type CheckoutLineInput = {
  variantId?: string | null;
  title: string;
  sku?: string | null;
  quantity: number;
  priceMinor: number;
};

/** Idle OPEN checkouts older than this are treated as abandoned. */
export const ABANDON_AFTER_MS = 30 * 60 * 1000;

export async function upsertOpenCheckout(input: {
  token?: string | null;
  email?: string | null;
  customerId?: string | null;
  lines: CheckoutLineInput[];
  shippingMinor?: number;
  discountCode?: string | null;
  shippingMethod?: string | null;
  shippingAddress?: Prisma.InputJsonValue;
  cartPayload?: CartState | null;
}) {
  if (input.lines.length === 0) {
    throw new Error("Cannot sync an empty cart");
  }

  const subtotalMinor = input.lines.reduce((s, l) => s + l.quantity * l.priceMinor, 0);
  let discountMinor = 0;
  if (input.discountCode) {
    const result = await evaluateDiscountCode(input.discountCode, subtotalMinor, {
      // Cart sync has no session; restricted codes only apply at validate/checkout when signed in.
      sessionEmail: null,
      isRegistered: false,
      customerEmail: input.email,
    });
    if (result.ok) discountMinor = result.amountMinor;
  }
  const shippingMinor = input.shippingMinor ?? 0;
  const totalMinor = Math.max(0, subtotalMinor + shippingMinor - discountMinor);

  const data = {
    email: input.email?.trim().toLowerCase() || undefined,
    customerId: input.customerId ?? undefined,
    subtotalMinor,
    shippingMinor,
    discountMinor,
    totalMinor,
    discountCode: input.discountCode ?? undefined,
    shippingMethod: input.shippingMethod ?? undefined,
    shippingAddress: input.shippingAddress,
    cartPayload: (input.cartPayload ?? undefined) as Prisma.InputJsonValue | undefined,
    status: CheckoutStatus.OPEN,
    abandonedAt: null as Date | null,
    completedAt: null as Date | null,
  };

  const lineCreates = input.lines.map((l) => ({
    variantId: l.variantId || undefined,
    title: l.title,
    sku: l.sku ?? undefined,
    quantity: l.quantity,
    priceMinor: l.priceMinor,
  }));

  let existing =
    input.token
      ? await prisma.checkout.findUnique({ where: { token: input.token } })
      : null;

  if (!existing && input.customerId) {
    existing = await prisma.checkout.findFirst({
      where: { customerId: input.customerId, status: CheckoutStatus.OPEN },
      orderBy: { updatedAt: "desc" },
    });
  }

  if (!existing && data.email) {
    existing = await prisma.checkout.findFirst({
      where: { email: data.email, status: CheckoutStatus.OPEN, customerId: null },
      orderBy: { updatedAt: "desc" },
    });
  }

  if (existing && existing.status === CheckoutStatus.OPEN) {
    await prisma.checkoutLine.deleteMany({ where: { checkoutId: existing.id } });
    return prisma.checkout.update({
      where: { id: existing.id },
      data: {
        ...data,
        lines: { create: lineCreates },
      },
      include: { lines: true, customer: true },
    });
  }

  if (existing && existing.status !== CheckoutStatus.OPEN) {
    // Start a fresh open checkout for a new cart attempt.
    return prisma.checkout.create({
      data: {
        ...data,
        lines: { create: lineCreates },
      },
      include: { lines: true, customer: true },
    });
  }

  return prisma.checkout.create({
    data: {
      ...data,
      lines: { create: lineCreates },
    },
    include: { lines: true, customer: true },
  });
}

export async function markCheckoutAbandoned(tokenOrId: string) {
  const checkout = await prisma.checkout.findFirst({
    where: { OR: [{ id: tokenOrId }, { token: tokenOrId }] },
  });
  if (!checkout) return null;
  return prisma.checkout.update({
    where: { id: checkout.id },
    data: { status: CheckoutStatus.ABANDONED, abandonedAt: new Date() },
  });
}

export async function completeCheckoutByToken(token: string | null | undefined) {
  if (!token) return null;
  const checkout = await prisma.checkout.findUnique({ where: { token } });
  if (!checkout || checkout.status === CheckoutStatus.COMPLETED) return checkout;
  return prisma.checkout.update({
    where: { id: checkout.id },
    data: { status: CheckoutStatus.COMPLETED, completedAt: new Date() },
  });
}

/** Mark stale OPEN checkouts as ABANDONED so admin lists stay accurate. */
export async function abandonStaleOpenCheckouts(olderThanMs = ABANDON_AFTER_MS) {
  const cutoff = new Date(Date.now() - olderThanMs);
  const result = await prisma.checkout.updateMany({
    where: {
      status: CheckoutStatus.OPEN,
      updatedAt: { lt: cutoff },
    },
    data: {
      status: CheckoutStatus.ABANDONED,
      abandonedAt: new Date(),
    },
  });
  return result.count;
}

export async function getCheckoutForRecovery(token: string) {
  return prisma.checkout.findUnique({
    where: { token },
    include: {
      lines: true,
      customer: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
        },
      },
    },
  });
}

export function cartStateFromCheckout(checkout: {
  cartPayload: unknown;
  lines: { title: string; sku: string | null; quantity: number; priceMinor: number }[];
  discountCode: string | null;
  recoveryDiscountCode: string | null;
}): { cart: CartState; discountCode: string | null } {
  const discountCode = checkout.recoveryDiscountCode || checkout.discountCode || null;
  const payload = checkout.cartPayload as CartState | null;
  if (payload && Array.isArray(payload.lines) && payload.lines.length > 0) {
    return {
      cart: {
        lines: payload.lines,
        updatedAt: payload.updatedAt || new Date().toISOString(),
      },
      discountCode,
    };
  }

  // Fallback: sku stores storefront productId when cartPayload is missing.
  const lines = checkout.lines
    .filter((l) => l.sku)
    .map((l, index) => ({
      id: `recovered-${index}-${l.sku}`,
      productId: l.sku as string,
      quantity: l.quantity,
      addons: [] as { productId: string; quantity: number }[],
    }));

  return {
    cart: { lines, updatedAt: new Date().toISOString() },
    discountCode,
  };
}
