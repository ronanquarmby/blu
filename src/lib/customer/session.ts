import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/db";

export const CUSTOMER_COOKIE = "blu_customer_session";

export type CustomerSessionPayload = {
  customerId: string;
  email: string;
  exp: number;
};

function secret() {
  return (
    process.env.CUSTOMER_SESSION_SECRET ||
    process.env.ADMIN_SESSION_SECRET ||
    process.env.STAFF_SESSION_SECRET ||
    ""
  );
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function encodeCustomerSession(
  data: Omit<CustomerSessionPayload, "exp">,
  ttlHours = 24 * 14,
) {
  const payload: CustomerSessionPayload = {
    ...data,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeCustomerSession(
  token: string | undefined | null,
): CustomerSessionPayload | null {
  if (!token || !secret()) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body);
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  } catch {
    return null;
  }
  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8"),
    ) as CustomerSessionPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function customerCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 14) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

export async function getCustomerSession() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  const session = decodeCustomerSession(token);
  if (!session) return null;
  const customer = await prisma.customer.findUnique({
    where: { id: session.customerId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      passwordHash: true,
      addresses: {
        orderBy: [{ isDefault: "desc" }, { id: "asc" }],
        take: 1,
      },
    },
  });
  if (!customer || !customer.passwordHash) return null;
  const { passwordHash, ...safe } = customer;
  void passwordHash;
  return { session, customer: safe };
}
