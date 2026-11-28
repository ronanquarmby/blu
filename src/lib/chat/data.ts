import { createHash } from "crypto";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";

export type ChatOrderLookupInput = {
  email: string;
  orderNumber?: number | null;
  reference?: string | null;
};

export type ChatOrderSummary =
  | { found: false }
  | {
      found: true;
      number: number;
      reference: string;
      status: string;
      financialStatus: string;
      fulfillmentStatus: string;
      createdAt: string;
      total: string;
      shipping: string;
      discount: string;
      shippingMethod: string | null;
      lines: { title: string; quantity: number; total: string }[];
      tracking: { carrier: string | null; number: string | null; url: string | null }[];
    };

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function hashIp(ip: string | null | undefined) {
  if (!ip) return null;
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

/** Verified order lookup for chat — email must match. Safe fields only. */
export async function lookupOrderForChat(
  input: ChatOrderLookupInput,
): Promise<ChatOrderSummary> {
  const email = normalizeEmail(input.email);
  if (!email || (!input.orderNumber && !input.reference?.trim())) {
    return { found: false };
  }

  const order = await prisma.order.findFirst({
    where: {
      AND: [
        { email: { equals: email, mode: "insensitive" } },
        input.orderNumber
          ? { number: input.orderNumber }
          : { reference: input.reference!.trim().toUpperCase() },
      ],
    },
    include: {
      lines: { orderBy: { id: "asc" } },
      fulfillments: { orderBy: { createdAt: "desc" }, take: 3 },
    },
  });

  if (!order) return { found: false };

  return {
    found: true,
    number: order.number,
    reference: order.reference,
    status: order.status,
    financialStatus: order.financialStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    createdAt: order.createdAt.toISOString(),
    total: formatMoney(order.totalMinor),
    shipping: formatMoney(order.shippingMinor),
    discount: formatMoney(order.discountMinor),
    shippingMethod: order.shippingMethod,
    lines: order.lines.map((line) => ({
      title: line.title,
      quantity: line.quantity,
      total: formatMoney(line.totalMinor),
    })),
    tracking: order.fulfillments.map((f) => ({
      carrier: f.carrier,
      number: f.trackingNumber,
      url: f.trackingUrl,
    })),
  };
}

export async function ensureChatSession(opts: {
  sessionId?: string | null;
  ipHash?: string | null;
  customerEmail?: string | null;
}) {
  if (opts.sessionId) {
    const existing = await prisma.chatSession.findUnique({
      where: { id: opts.sessionId },
    });
    if (existing) {
      if (opts.customerEmail && !existing.customerEmail) {
        return prisma.chatSession.update({
          where: { id: existing.id },
          data: { customerEmail: normalizeEmail(opts.customerEmail) },
        });
      }
      return existing;
    }
  }

  return prisma.chatSession.create({
    data: {
      ipHash: opts.ipHash ?? undefined,
      customerEmail: opts.customerEmail
        ? normalizeEmail(opts.customerEmail)
        : undefined,
    },
  });
}

export async function appendChatMessages(
  sessionId: string,
  messages: { role: "user" | "assistant" | "system" | "tool"; content: string }[],
) {
  if (messages.length === 0) return;
  await prisma.chatMessage.createMany({
    data: messages.map((m) => ({
      sessionId,
      role: m.role,
      content: m.content,
    })),
  });
  await prisma.chatSession.update({
    where: { id: sessionId },
    data: { updatedAt: new Date() },
  });
}

export async function getRecentChatMessages(sessionId: string, limit = 24) {
  const rows = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
  return rows.reverse();
}
