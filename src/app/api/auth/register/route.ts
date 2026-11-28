import { NextResponse } from "next/server";
import { registerCustomer } from "@/lib/customer/auth";
import {
  CUSTOMER_COOKIE,
  customerCookieOptions,
  encodeCustomerSession,
} from "@/lib/customer/session";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customer = await registerCustomer({
      email: String(body.email ?? ""),
      password: String(body.password ?? ""),
      firstName: body.firstName ? String(body.firstName) : undefined,
      lastName: body.lastName ? String(body.lastName) : undefined,
      phone: body.phone ? String(body.phone) : undefined,
    });

    const token = encodeCustomerSession({
      customerId: customer.id,
      email: customer.email,
    });

    const response = NextResponse.json({ ok: true, customer });
    response.cookies.set(CUSTOMER_COOKIE, token, customerCookieOptions());
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not create account." },
      { status: 400 },
    );
  }
}
