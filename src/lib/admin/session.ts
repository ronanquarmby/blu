import { cache } from "react";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { prisma } from "@/lib/db";
import type { StaffRole } from "@prisma/client";

export const STAFF_COOKIE = "blu_staff_session";

export type SessionPayload = {
  staffId: string;
  email: string;
  role: StaffRole;
  exp: number;
};

function secret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.STAFF_SESSION_SECRET || "";
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function encodeSession(data: Omit<SessionPayload, "exp">, ttlHours = 12) {
  const payload: SessionPayload = {
    ...data,
    exp: Date.now() + ttlHours * 60 * 60 * 1000,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function decodeSession(token: string | undefined | null): SessionPayload | null {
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
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

type StaffSnap = {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  active: boolean;
};

const staffCache = new Map<string, { staff: StaffSnap; exp: number }>();

async function readStaffSession() {
  const jar = await cookies();
  const token = jar.get(STAFF_COOKIE)?.value;
  const session = decodeSession(token);
  if (!session) return null;

  const cached = staffCache.get(session.staffId);
  if (cached && cached.exp > Date.now()) {
    return { session, staff: cached.staff };
  }

  const staff = await prisma.staffUser.findFirst({
    where: { id: session.staffId, active: true },
    select: { id: true, email: true, name: true, role: true, active: true },
  });
  if (!staff) {
    staffCache.delete(session.staffId);
    return null;
  }

  staffCache.set(session.staffId, { staff, exp: Date.now() + 60_000 });
  return { session, staff };
}

/** One staff lookup per request, then reused for a minute across admin navigations. */
export const getStaffSession = cache(readStaffSession);

export async function requireStaff() {
  const result = await getStaffSession();
  if (!result) return null;
  return result;
}

/** Legacy cookie compatibility during migration */
export { STAFF_COOKIE as ADMIN_COOKIE };
