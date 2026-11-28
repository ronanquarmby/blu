import { NextResponse } from "next/server";
import {
  discountContextFromSession,
  evaluateDiscountCode,
} from "@/lib/discounts/service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const code = String(body.code ?? "").trim();
    const subtotalMinor = Number(body.subtotalMinor ?? 0);
    const customerEmail =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!code) {
      return NextResponse.json({ ok: false, error: "Enter a discount code." }, { status: 400 });
    }
    if (!Number.isFinite(subtotalMinor) || subtotalMinor < 0) {
      return NextResponse.json({ ok: false, error: "Invalid cart total." }, { status: 400 });
    }

    const sessionContext = await discountContextFromSession();
    const result = await evaluateDiscountCode(code, subtotalMinor, {
      ...sessionContext,
      customerEmail: customerEmail || sessionContext.sessionEmail,
    });
    if (!result.ok) {
      return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
    }

    // Product subtotal only — never reduce below zero / never touch shipping.
    const discountMinor = Math.min(Math.max(0, result.amountMinor), subtotalMinor);

    return NextResponse.json({
      ok: true,
      code: result.discount.code,
      type: result.discount.type,
      discountMinor,
      label:
        result.discount.type === "PERCENTAGE"
          ? `${result.discount.code} (−${result.discount.valuePercent ?? 0}%)`
          : result.discount.type === "FIXED_AMOUNT"
            ? `${result.discount.code} (−products)`
            : result.discount.code,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Could not validate code." },
      { status: 500 },
    );
  }
}
