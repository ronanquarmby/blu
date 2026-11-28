import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { getLiveVisitorStats } from "@/lib/analytics/service";

export async function GET() {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const stats = await getLiveVisitorStats();
    return NextResponse.json(stats);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Failed to load live visitors" },
      { status: 500 },
    );
  }
}
