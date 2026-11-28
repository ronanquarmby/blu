import { NextResponse } from "next/server";
import { DiscountType } from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { parseZarToMinor } from "@/lib/admin/money";
import { createDiscount, listDiscounts } from "@/lib/discounts/service";

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ discounts: await listDiscounts() });
}

export async function POST(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const type = body.type as DiscountType;
    const allowedEmails = Array.isArray(body.allowedEmails)
      ? body.allowedEmails.map((e: unknown) => String(e ?? "").trim()).filter(Boolean)
      : typeof body.allowedEmails === "string"
        ? body.allowedEmails
            .split(/[\n,;]+/)
            .map((e: string) => e.trim())
            .filter(Boolean)
        : [];
    const startsAt = body.startsAt ? new Date(String(body.startsAt)) : null;
    const endsAt = body.endsAt ? new Date(String(body.endsAt)) : null;
    if (startsAt && Number.isNaN(startsAt.getTime())) {
      return NextResponse.json({ error: "Invalid start date" }, { status: 400 });
    }
    if (endsAt && Number.isNaN(endsAt.getTime())) {
      return NextResponse.json({ error: "Invalid end date" }, { status: 400 });
    }
    if (startsAt && endsAt && endsAt < startsAt) {
      return NextResponse.json({ error: "End date must be after start date" }, { status: 400 });
    }

    const discount = await createDiscount({
      code: String(body.code ?? ""),
      type,
      valuePercent: type === DiscountType.PERCENTAGE ? Number(body.value) : null,
      valueMinor: type === DiscountType.FIXED_AMOUNT ? parseZarToMinor(String(body.value ?? "0")) : null,
      usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
      startsAt,
      endsAt,
      oncePerCustomer: body.oncePerCustomer !== false,
      allowedEmails,
    });
    return NextResponse.json({ discount }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create discount" },
      { status: 400 },
    );
  }
}
