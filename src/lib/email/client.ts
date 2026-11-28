import { Resend } from "resend";
import { getEmailConfig } from "./config";

export type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  tags?: { name: string; value: string }[];
};

export type SendEmailResult =
  | { ok: true; id: string | null; skipped?: boolean }
  | { ok: false; error: string; skipped?: boolean };

let resendClient: Resend | null = null;

function getResend() {
  const { apiKey, enabled } = getEmailConfig();
  if (!enabled) return null;
  if (!resendClient) resendClient = new Resend(apiKey);
  return resendClient;
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const config = getEmailConfig();
  const recipients = Array.isArray(input.to) ? input.to : [input.to];
  const to = recipients.map((e) => e.trim().toLowerCase()).filter(Boolean);

  if (!to.length) {
    return { ok: false, error: "No recipient email address." };
  }

  if (!config.enabled) {
    console.info("[email:skipped]", {
      reason: "Resend not configured (set RESEND_API_KEY and RESEND_FROM_EMAIL)",
      to,
      subject: input.subject,
    });
    return { ok: true, id: null, skipped: true };
  }

  try {
    const resend = getResend();
    if (!resend) {
      return { ok: false, error: "Email client unavailable.", skipped: true };
    }

    const { data, error } = await resend.emails.send({
      from: config.from,
      to,
      subject: input.subject,
      html: input.html,
      text: input.text,
      replyTo: config.replyTo,
      tags: input.tags,
    });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, id: data?.id ?? null };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to send email.",
    };
  }
}
