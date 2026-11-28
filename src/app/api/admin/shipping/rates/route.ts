import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { parseZarToMinor } from "@/lib/admin/money";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await request.json();
    const rate = await prisma.shippingRate.create({
      data: {
        zoneId: String(body.zoneId),
        name: String(body.name ?? "").trim(),
        priceMinor: parseZarToMinor(String(body.price ?? "0")),
        active: true,
      },
    });
    return NextResponse.json({ rate }, { status: 201 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to create rate" },
      { status: 400 },
    );
  }
}
