import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

export async function GET(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const messages = await prisma.contactMessage.findMany({
    where: status ? { status: status as "NEW" | "READ" | "ARCHIVED" } : undefined,
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ messages });
}
