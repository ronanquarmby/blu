import { randomUUID } from "crypto";
import type { ValidatedCart } from "@/lib/cart/types";
import type { CheckoutPayload } from "@/lib/payments/provider";

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "processing"
  | "shipped"
  | "cancelled"
  | "refunded"
  | "failed";

export type OrderRecord = {
  id: string;
  reference: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  customerId?: string | null;
  customer: CheckoutPayload["customer"];
  shipping: CheckoutPayload["shipping"];
  billing: CheckoutPayload["shipping"];
  shippingMethodId: string;
  discountCode?: string;
  currency: "ZAR";
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  totalMinor: number;
  lines: ValidatedCart["lines"];
  payment?: {
    provider: string;
    paymentId: string;
    status: string;
  };
  idempotencyKey: string;
};

const globalStore = globalThis as unknown as {
  __bluOrders?: Map<string, OrderRecord>;
  __bluIdempotency?: Map<string, string>;
};

function orders() {
  if (!globalStore.__bluOrders) globalStore.__bluOrders = new Map();
  return globalStore.__bluOrders;
}

function idempotency() {
  if (!globalStore.__bluIdempotency) globalStore.__bluIdempotency = new Map();
  return globalStore.__bluIdempotency;
}

function makeReference() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BLU-${stamp}-${rand}`;
}

export function createOrder(input: {
  payload: CheckoutPayload;
  cart: ValidatedCart;
  idempotencyKey: string;
  customerId?: string | null;
}): OrderRecord {
  const existingId = idempotency().get(input.idempotencyKey);
  if (existingId) {
    const existing = orders().get(existingId);
    if (existing) return existing;
  }

  const now = new Date().toISOString();
  const order: OrderRecord = {
    id: randomUUID(),
    reference: makeReference(),
    status: "pending_payment",
    createdAt: now,
    updatedAt: now,
    customerId: input.customerId ?? null,
    customer: input.payload.customer,
    shipping: input.payload.shipping,
    billing: input.payload.billingSameAsShipping
      ? input.payload.shipping
      : (input.payload.billing ?? input.payload.shipping),
    shippingMethodId: input.payload.shippingMethodId,
    discountCode: input.payload.discountCode || undefined,
    currency: "ZAR",
    subtotalMinor: input.cart.subtotalMinor,
    shippingMinor: 0,
    discountMinor: 0,
    totalMinor: input.cart.subtotalMinor,
    lines: input.cart.lines,
    idempotencyKey: input.idempotencyKey,
  };

  orders().set(order.id, order);
  idempotency().set(input.idempotencyKey, order.id);
  return order;
}

export function getOrder(id: string) {
  return orders().get(id) ?? null;
}

export function getOrderByReference(reference: string) {
  return [...orders().values()].find((o) => o.reference === reference) ?? null;
}

export function listOrders() {
  return [...orders().values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function updateOrderStatus(id: string, status: OrderStatus, payment?: OrderRecord["payment"]) {
  const order = orders().get(id);
  if (!order) return null;
  const next = {
    ...order,
    status,
    updatedAt: new Date().toISOString(),
    payment: payment ?? order.payment,
  };
  orders().set(id, next);
  return next;
}

export function patchOrder(id: string, patch: Partial<OrderRecord>) {
  const order = orders().get(id);
  if (!order) return null;
  const next = {
    ...order,
    ...patch,
    id: order.id,
    updatedAt: new Date().toISOString(),
  };
  orders().set(id, next);
  return next;
}

/** Simple discount foundation — codes managed in admin content later. */
export function applyDiscountCode(code: string | undefined, subtotalMinor: number) {
  if (!code) return { discountMinor: 0, label: null as string | null };
  const normalized = code.trim().toUpperCase();
  if (normalized === "BLUTEST10") {
    return {
      discountMinor: Math.round(subtotalMinor * 0.1),
      label: "BLUTEST10 (10% test code)",
    };
  }
  return { discountMinor: 0, label: null };
}
