import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendChatMessages,
  ensureChatSession,
  hashIp,
} from "@/lib/chat/data";
import { runChatCompletion } from "@/lib/chat/openai";
import { checkChatRateLimit } from "@/lib/chat/rate-limit";

const bodySchema = z.object({
  sessionId: z.string().min(8).max(64).optional().nullable(),
  message: z.string().trim().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      }),
    )
    .max(24)
    .optional()
    .default([]),
});

function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "unknown";
}

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return NextResponse.json(
      {
        error:
          "Chat is not configured yet. Add OPENAI_API_KEY to the server environment.",
      },
      { status: 503 },
    );
  }

  const ip = clientIp(request);
  const limited = checkChatRateLimit(`chat:${ip}`);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  try {
    const json = await request.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid chat request." }, { status: 400 });
    }

    const { message, history, sessionId } = parsed.data;
    const session = await ensureChatSession({
      sessionId,
      ipHash: hashIp(ip),
    });

    await appendChatMessages(session.id, [{ role: "user", content: message }]);

    const conversation = [
      ...history.slice(-20),
      { role: "user" as const, content: message },
    ];

    const reply = await runChatCompletion({ history: conversation });

    await appendChatMessages(session.id, [
      { role: "assistant", content: reply },
    ]);

    return NextResponse.json({
      sessionId: session.id,
      reply,
    });
  } catch (error) {
    console.error("[chat]", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again or use /contact.",
      },
      { status: 500 },
    );
  }
}
