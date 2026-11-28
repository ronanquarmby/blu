import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email/client";
import { getEmailConfig } from "@/lib/email/config";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim() || null;
    const subject = String(body.subject ?? "").trim() || null;
    const message = String(body.message ?? "").trim();

    if (!name || name.length > 120) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!email.includes("@") || email.length > 160) {
      return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    }
    if (!message || message.length < 5) {
      return NextResponse.json({ error: "Please enter a message." }, { status: 400 });
    }
    if (message.length > 5000) {
      return NextResponse.json({ error: "Message is too long." }, { status: 400 });
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name,
        email,
        phone,
        subject,
        message,
        meta: {
          userAgent: request.headers.get("user-agent"),
        },
      },
    });

    const notifyTo =
      process.env.CONTACT_NOTIFY_EMAIL?.trim() ||
      process.env.STAFF_OWNER_EMAIL?.trim() ||
      "";

    if (notifyTo && getEmailConfig().enabled) {
      await sendEmail({
        to: notifyTo,
        subject: `Blu contact: ${subject || name}`,
        html: `
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          ${phone ? `<p><strong>Phone:</strong> ${escapeHtml(phone)}</p>` : ""}
          ${subject ? `<p><strong>Subject:</strong> ${escapeHtml(subject)}</p>` : ""}
          <p><strong>Message:</strong></p>
          <p>${escapeHtml(message).replaceAll("\n", "<br/>")}</p>
          <p style="color:#6d7175;font-size:12px;">Saved in Admin → Messages (${saved.id})</p>
        `,
        tags: [{ name: "type", value: "contact_form" }],
      });
    }

    return NextResponse.json({ ok: true, id: saved.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not send message." },
      { status: 500 },
    );
  }
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
