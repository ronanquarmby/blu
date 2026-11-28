import { NextResponse } from "next/server";
import { CheckoutStatus } from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";
import { evaluateDiscountCode } from "@/lib/discounts/service";
import { sendAbandonedCartEmail } from "@/lib/email/send";
import { formatMoney } from "@/lib/config/store";

function discountLabelFromEval(
  evaluated: Awaited<ReturnType<typeof evaluateDiscountCode>>,
) {
  if (!evaluated.ok) return null;
  const d = evaluated.discount;
  if (d.type === "PERCENTAGE") return `${d.valuePercent ?? 0}% off`;
  if (d.type === "FIXED_AMOUNT") return `${formatMoney(d.valueMinor ?? 0)} off`;
  if (d.type === "FREE_SHIPPING") return "Free shipping";
  return d.code;
}

async function sendRecoveryForCheckout(
  checkoutId: string,
  discountCodeRaw?: string | null,
) {
  const checkout = await prisma.checkout.findUnique({
    where: { id: checkoutId },
    include: {
      lines: true,
      customer: {
        include: {
          addresses: { where: { isDefault: true }, take: 1 },
        },
      },
    },
  });
  if (!checkout) return { error: "Not found", status: 404 as const };
  const email = checkout.email ?? checkout.customer?.email;
  if (!email) {
    return {
      error: "Checkout has no email — cannot send recovery email.",
      status: 400 as const,
    };
  }

  let recoveryDiscountCode: string | null = null;
  let discountLabel: string | null = null;
  let discountMinor = checkout.discountMinor;
  const requested = discountCodeRaw?.trim().toUpperCase() || null;
  if (requested) {
    const evaluated = await evaluateDiscountCode(requested, checkout.subtotalMinor, {
      bypassLoginCheck: true,
      customerEmail: email,
    });
    if (!evaluated.ok) {
      return { error: evaluated.error, status: 400 as const };
    }
    recoveryDiscountCode = evaluated.discount.code;
    discountLabel = discountLabelFromEval(evaluated);
    discountMinor = evaluated.amountMinor;
  }

  const totalMinor = Math.max(
    0,
    checkout.subtotalMinor + checkout.shippingMinor - discountMinor,
  );

  const emailResult = await sendAbandonedCartEmail({
    to: email,
    firstName: checkout.customer?.firstName,
    lastName: checkout.customer?.lastName,
    lines: checkout.lines.map((line) => ({
      title: line.title,
      quantity: line.quantity,
      totalMinor: line.priceMinor * line.quantity,
    })),
    totalMinor,
    checkoutToken: checkout.token,
    discountCode: recoveryDiscountCode,
    discountLabel,
  });

  if (!emailResult.ok) {
    return { error: emailResult.error ?? "Email failed", status: 400 as const };
  }

  const updated = await prisma.checkout.update({
    where: { id: checkout.id },
    data: {
      status:
        checkout.status === CheckoutStatus.OPEN
          ? CheckoutStatus.ABANDONED
          : checkout.status,
      abandonedAt: checkout.abandonedAt ?? new Date(),
      recoverySentAt: new Date(),
      recoveryDiscountCode: recoveryDiscountCode ?? undefined,
      discountCode: recoveryDiscountCode ?? checkout.discountCode,
      discountMinor,
      totalMinor,
    },
    include: { lines: true, customer: true },
  });

  return { checkout: updated, email: emailResult };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();

  if (body.action === "abandon") {
    const checkout = await prisma.checkout.update({
      where: { id },
      data: {
        status: CheckoutStatus.ABANDONED,
        abandonedAt: new Date(),
      },
      include: { lines: true, customer: true },
    });

    const email = null as Awaited<ReturnType<typeof sendAbandonedCartEmail>> | null;
    if (body.sendEmail && (checkout.email || checkout.customer?.email)) {
      const result = await sendRecoveryForCheckout(id, body.discountCode);
      if ("error" in result && result.error) {
        return NextResponse.json({ checkout, emailError: result.error });
      }
      return NextResponse.json(result);
    }

    return NextResponse.json({ checkout, email });
  }

  if (body.action === "send_recovery") {
    const result = await sendRecoveryForCheckout(id, body.discountCode);
    if ("error" in result && result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
