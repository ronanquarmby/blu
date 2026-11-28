import { storeConfig } from "@/lib/config/store";
import { sendEmail } from "./client";
import {
  abandonedCartEmail,
  invoiceEmail,
  orderConfirmationEmail,
  refundEmail,
  shippedEmail,
} from "./templates";

function customerName(first?: string | null, last?: string | null) {
  return [first, last].filter(Boolean).join(" ") || null;
}

export async function sendOrderConfirmation(input: {
  to: string;
  firstName?: string | null;
  lastName?: string | null;
  orderNumber: string | number;
  reference: string;
  totalMinor: number;
  lines: { title: string; quantity: number; totalMinor?: number }[];
}) {
  const content = orderConfirmationEmail({
    customerName: customerName(input.firstName, input.lastName),
    orderNumber: input.orderNumber,
    reference: input.reference,
    totalMinor: input.totalMinor,
    lines: input.lines,
  });
  return sendEmail({
    to: input.to,
    subject: content.subject,
    html: content.html,
    tags: [{ name: "type", value: "order_confirmation" }],
  });
}

export async function sendAbandonedCartEmail(input: {
  to: string;
  firstName?: string | null;
  lastName?: string | null;
  lines: { title: string; quantity: number; totalMinor?: number }[];
  totalMinor: number;
  checkoutToken?: string;
  discountCode?: string | null;
  discountLabel?: string | null;
}) {
  const params = new URLSearchParams();
  if (input.checkoutToken) params.set("recover", input.checkoutToken);
  if (input.discountCode) params.set("discount", input.discountCode);
  const checkoutUrl = input.checkoutToken
    ? `${storeConfig.siteUrl}/checkout?${params.toString()}`
    : `${storeConfig.siteUrl}/cart`;
  const content = abandonedCartEmail({
    customerName: customerName(input.firstName, input.lastName),
    email: input.to,
    checkoutUrl,
    lines: input.lines,
    totalMinor: input.totalMinor,
    discountCode: input.discountCode,
    discountLabel: input.discountLabel,
  });
  return sendEmail({
    to: input.to,
    subject: content.subject,
    html: content.html,
    tags: [{ name: "type", value: "abandoned_cart" }],
  });
}

export async function sendInvoiceEmail(input: {
  to: string;
  firstName?: string | null;
  lastName?: string | null;
  invoiceNumber: string;
  orderNumber: string | number;
  totalMinor: number;
  amountDueMinor: number;
  dueAt?: Date | null;
  lines: { title: string; quantity: number; totalMinor?: number }[];
}) {
  const content = invoiceEmail({
    customerName: customerName(input.firstName, input.lastName),
    invoiceNumber: input.invoiceNumber,
    orderNumber: input.orderNumber,
    totalMinor: input.totalMinor,
    amountDueMinor: input.amountDueMinor,
    dueAt: input.dueAt,
    lines: input.lines,
  });
  return sendEmail({
    to: input.to,
    subject: content.subject,
    html: content.html,
    tags: [{ name: "type", value: "invoice" }],
  });
}

export async function sendShippedEmail(input: {
  to: string;
  firstName?: string | null;
  lastName?: string | null;
  orderNumber: string | number;
  carrier?: string | null;
  trackingNumber?: string | null;
  trackingUrl?: string | null;
  message?: string | null;
  lines: { title: string; quantity: number }[];
}) {
  const content = shippedEmail({
    customerName: customerName(input.firstName, input.lastName),
    orderNumber: input.orderNumber,
    carrier: input.carrier,
    trackingNumber: input.trackingNumber,
    trackingUrl: input.trackingUrl,
    message: input.message,
    lines: input.lines,
  });
  return sendEmail({
    to: input.to,
    subject: content.subject,
    html: content.html,
    tags: [{ name: "type", value: "shipped" }],
  });
}

export async function sendRefundEmail(input: {
  to: string;
  firstName?: string | null;
  lastName?: string | null;
  orderNumber: string | number;
  message: string;
  totalMinor?: number;
}) {
  const content = refundEmail({
    customerName: customerName(input.firstName, input.lastName),
    orderNumber: input.orderNumber,
    message: input.message,
    totalMinor: input.totalMinor,
  });
  return sendEmail({
    to: input.to,
    subject: content.subject,
    html: content.html,
    tags: [{ name: "type", value: "refund" }],
  });
}
