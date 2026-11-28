/**
 * Resend email configuration.
 * Leave unset in local/dev — sends are skipped (logged) until credentials are provided.
 * For go-live: set RESEND_API_KEY + RESEND_FROM_EMAIL on a verified Resend domain.
 */
export function getEmailConfig() {
  const apiKey = process.env.RESEND_API_KEY?.trim() || "";
  const fromEmail =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    "";
  const fromName = process.env.RESEND_FROM_NAME?.trim() || "Blu";
  const replyTo = process.env.RESEND_REPLY_TO?.trim() || undefined;
  const enabled = Boolean(apiKey && fromEmail);

  return {
    provider: "resend" as const,
    apiKey,
    fromEmail,
    fromName,
    replyTo,
    enabled,
    from: fromEmail ? `${fromName} <${fromEmail}>` : "",
  };
}

export function isEmailConfigured() {
  return getEmailConfig().enabled;
}
