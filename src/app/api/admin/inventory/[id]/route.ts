import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await request.json();
  const level = await prisma.inventoryLevel.update({
    where: { id },
    data: { available: Number(body.available) || 0 },
  });
  return NextResponse.json({ level });
}
