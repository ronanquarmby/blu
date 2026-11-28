import { NextResponse } from "next/server";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

export async function POST(request: Request) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const type = String(body.type);
  const provider = String(body.provider);
  const enabled = Boolean(body.enabled);

  const integration = await prisma.integration.upsert({
    where: { type_provider: { type, provider } },
    update: { enabled },
    create: { type, provider, enabled, settings: {}, secrets: {} },
  });

  return NextResponse.json({ integration });
}
