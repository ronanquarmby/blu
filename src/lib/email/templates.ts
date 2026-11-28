import { formatMoney, storeConfig } from "@/lib/config/store";

const brand = storeConfig.brand.name;

function layout(title: string, body: string) {
  return `<!DOCTYPE html>
<html>
  <body style="margin:0;padding:0;background:#F4F7FA;font-family:Manrope,Segoe UI,sans-serif;color:#022534;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F4F7FA;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;padding:32px 28px;">
            <tr><td style="font-size:13px;letter-spacing:0.14em;text-transform:uppercase;color:#6d7175;">${brand}</td></tr>
            <tr><td style="padding-top:12px;font-size:24px;font-weight:600;color:#022534;">${title}</td></tr>
            <tr><td style="padding-top:16px;font-size:15px;line-height:1.6;color:#4a5560;">${body}</td></tr>
            <tr><td style="padding-top:28px;font-size:12px;color:#8a939c;">Better Living. By Blu.</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function linesList(
  lines: { title: string; quantity: number; totalMinor?: number }[],
) {
  return `<ul style="padding-left:18px;margin:12px 0;">${lines
    .map((line) => {
      const total =
        typeof line.totalMinor === "number" ? ` — ${formatMoney(line.totalMinor)}` : "";
      return `<li>${escapeHtml(line.title)} × ${line.quantity}${total}</li>`;
    })
    .join("")}</ul>`;
}

export function orderConfirmationEmail(input: {
  customerName?: string | null;
  orderNumber: string | number;
  reference: string;
  totalMinor: number;
  lines: { title: string; quantity: number; totalMinor?: number }[];
}) {
  const name = input.customerName?.trim() || "there";
  const subject = `Order confirmed — ${brand} #${input.orderNumber}`;
  const body = `
    <p>Hi ${escapeHtml(name)},</p>
    <p>Thank you for your order. We’ve received it and will be in touch with fulfilment updates.</p>
    <p><strong>Order #${escapeHtml(String(input.orderNumber))}</strong><br/>Reference: ${escapeHtml(input.reference)}</p>
    ${linesList(input.lines)}
    <p><strong>Total: ${formatMoney(input.totalMinor)}</strong></p>
    <p>If you have any questions, reply to this email and our team will help.</p>
  `;
  return { subject, html: layout("Order confirmation", body) };
}

export function abandonedCartEmail(input: {
  customerName?: string | null;
  email: string;
  checkoutUrl: string;
  lines: { title: string; quantity: number; totalMinor?: number }[];
  totalMinor: number;
  discountCode?: string | null;
  discountLabel?: string | null;
}) {
  const name = input.customerName?.trim() || "there";
  const subject = input.discountCode
    ? `A little something for your Blu cart — ${brand}`
    : `You left something behind — ${brand}`;
  const discountBlock = input.discountCode
    ? `<p style="margin:16px 0;padding:12px 14px;background:#F4F7FA;border-radius:10px;">
        We’ve reserved <strong>${escapeHtml(input.discountCode)}</strong>
        ${input.discountLabel ? ` (${escapeHtml(input.discountLabel)})` : ""} for you.
        It will apply automatically when you return to your cart.
      </p>`
    : "";
  const body = `
    <p>Hi ${escapeHtml(name)},</p>
    <p>Your Blu cart is still waiting. Complete your order whenever you’re ready:</p>
    ${linesList(input.lines)}
    <p>Cart total: <strong>${formatMoney(input.totalMinor)}</strong></p>
    ${discountBlock}
    <p><a href="${escapeHtml(input.checkoutUrl)}" style="display:inline-block;background:#08546C;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600;">Return to cart &amp; checkout</a></p>
    <p style="font-size:13px;color:#6d7175;">This link restores your saved items${input.discountCode ? " and applies your discount" : ""} automatically.</p>
  `;
  return { subject, html: layout("Your cart is waiting", body) };
}

export function invoiceEmail(input: {
  customerName?: string | null;
  invoiceNumber: string;
  orderNumber: string | number;
  totalMinor: number;
  amountDueMinor: number;
  dueAt?: Date | null;
  lines: { title: string; quantity: number; totalMinor?: number }[];
}) {
  const name = input.customerName?.trim() || "there";
  const due = input.dueAt ? input.dueAt.toLocaleDateString("en-ZA") : null;
  const subject = `Invoice ${input.invoiceNumber} — ${brand}`;
  const body = `
    <p>Hi ${escapeHtml(name)},</p>
    <p>Please find your invoice details below for order <strong>#${escapeHtml(String(input.orderNumber))}</strong>.</p>
    <p><strong>Invoice ${escapeHtml(input.invoiceNumber)}</strong><br/>
    Amount due: <strong>${formatMoney(input.amountDueMinor)}</strong>
    ${due ? `<br/>Due by: ${escapeHtml(due)}` : ""}</p>
    ${linesList(input.lines)}
    <p>Order total: ${formatMoney(input.totalMinor)}</p>
    <p>Please pay by EFT using payment reference <strong>${escapeHtml(input.invoiceNumber)}</strong> (your invoice number).</p>
    <p>Reply to this email if you need help.</p>
  `;
  return { subject, html: layout("Invoice", body) };
}

export function shippedEmail(input: {
  customerName?: string | null;
  orderNumber: string | number;
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  message?: string | null;
  lines: { title: string; quantity: number }[];
}) {
  const name = input.customerName?.trim() || "there";
  const subject = `Your Blu order #${input.orderNumber} has shipped`;
  const trackingBlock = [
    input.carrier ? `<p>Carrier: <strong>${escapeHtml(input.carrier)}</strong></p>` : "",
    input.trackingNumber
      ? `<p>Tracking number: <strong>${escapeHtml(input.trackingNumber)}</strong></p>`
      : "",
    input.trackingUrl
      ? `<p><a href="${escapeHtml(input.trackingUrl)}">Track your shipment</a></p>`
      : "",
  ].join("");
  const note = input.message?.trim()
    ? `<p>${escapeHtml(input.message.trim()).replaceAll("\n", "<br/>")}</p>`
    : "";
  const body = `
    <p>Hi ${escapeHtml(name)},</p>
    <p>Great news — order <strong>#${escapeHtml(String(input.orderNumber))}</strong> is on its way.</p>
    ${trackingBlock}
    ${note}
    ${linesList(input.lines)}
    <p>Thank you for choosing Blu.</p>
  `;
  return { subject, html: layout("Your order has shipped", body) };
}

export function refundEmail(input: {
  customerName?: string | null;
  orderNumber: string | number;
  message: string;
  totalMinor?: number;
}) {
  const name = input.customerName?.trim() || "there";
  const subject = `Refund update — ${brand} order #${input.orderNumber}`;
  const body = `
    <p>Hi ${escapeHtml(name)},</p>
    <p>We’ve processed a refund for order <strong>#${escapeHtml(String(input.orderNumber))}</strong>${
      typeof input.totalMinor === "number"
        ? ` (${formatMoney(input.totalMinor)})`
        : ""
    }.</p>
    <p>${escapeHtml(input.message).replaceAll("\n", "<br/>")}</p>
    <p>If you have any questions, reply to this email.</p>
  `;
  return { subject, html: layout("Refund confirmation", body) };
}
