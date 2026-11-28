import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

const MAX_PATH = 300;
const MAX_UA = 400;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const sessionId = String(body.sessionId ?? "").trim().slice(0, 80);
    const path = String(body.path ?? "/").trim().slice(0, MAX_PATH) || "/";
    const eventType = String(body.eventType ?? "page_view");
    if (!sessionId) {
      return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });
    }
    if (!["page_view", "page_heartbeat", "page_leave"].includes(eventType)) {
      return NextResponse.json({ error: "Invalid event type" }, { status: 400 });
    }

    const durationMs = Math.max(0, Math.min(Number(body.durationMs) || 0, 60 * 60 * 1000));
    const referrer =
      typeof body.referrer === "string" ? body.referrer.slice(0, MAX_PATH) : null;
    const userAgent = request.headers.get("user-agent")?.slice(0, MAX_UA) ?? null;

    // Skip admin + API noise
    if (path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    await prisma.analyticsEvent.create({
      data: {
        sessionId,
        path,
        eventType,
        durationMs,
        referrer,
        userAgent,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Collect failed" },
      { status: 400 },
    );
  }
}
