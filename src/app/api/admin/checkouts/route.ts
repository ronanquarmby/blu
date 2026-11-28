import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { abandonStaleOpenCheckouts } from "@/lib/checkouts/service";
import { prisma } from "@/lib/db";

/** Staff list of open / abandoned checkouts. Storefront sync uses /api/checkouts/sync. */
export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  await abandonStaleOpenCheckouts();
  const checkouts = await prisma.checkout.findMany({
    where: { status: { in: ["OPEN", "ABANDONED"] } },
    orderBy: { updatedAt: "desc" },
    include: { lines: true, customer: true },
    take: 100,
  });
  return NextResponse.json({ checkouts });
}
