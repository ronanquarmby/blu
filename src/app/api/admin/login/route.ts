import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { encodeSession, STAFF_COOKIE } from "@/lib/admin/session";

export async function POST(request: Request) {
  const body = await request.json();
  const emailOrUser = String(body.email ?? body.username ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!emailOrUser || !password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  if (!process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      { error: "ADMIN_SESSION_SECRET is not configured" },
      { status: 503 },
    );
  }

  // Accept email or legacy username "admin" → owner email
  const email =
    emailOrUser === "admin"
      ? (process.env.STAFF_OWNER_EMAIL ?? "admin@blu.local").toLowerCase()
      : emailOrUser;

  const staff = await prisma.staffUser.findFirst({
    where: { email, active: true },
  });

  if (!staff || !(await bcrypt.compare(password, staff.passwordHash))) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = encodeSession({
    staffId: staff.id,
    email: staff.email,
    role: staff.role,
  });

  const response = NextResponse.json({
    ok: true,
    staff: { id: staff.id, email: staff.email, name: staff.name, role: staff.role },
  });
  response.cookies.set(STAFF_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return response;
}
