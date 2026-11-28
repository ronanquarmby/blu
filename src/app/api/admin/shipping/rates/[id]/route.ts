import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    const body = await request.json();
    const data: { active?: boolean; name?: string; priceMinor?: number } = {};

    if (typeof body.active === "boolean") data.active = body.active;
    if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
    if (typeof body.priceMinor === "number" && Number.isFinite(body.priceMinor)) {
      data.priceMinor = Math.max(0, Math.round(body.priceMinor));
    }

    const rate = await prisma.shippingRate.update({
      where: { id },
      data,
    });
    return NextResponse.json({ rate });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to update rate" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  try {
    await prisma.shippingRate.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to delete rate" },
      { status: 400 },
    );
  }
}
