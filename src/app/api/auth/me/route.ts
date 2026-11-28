import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/customer/session";

export async function GET() {
  const result = await getCustomerSession();
  if (!result) {
    return NextResponse.json({ customer: null });
  }

  const { customer } = result;
  return NextResponse.json({
    customer: {
      id: customer.id,
      email: customer.email,
      firstName: customer.firstName,
      lastName: customer.lastName,
      phone: customer.phone,
      defaultAddress: customer.addresses[0]
        ? {
            line1: customer.addresses[0].line1,
            line2: customer.addresses[0].line2,
            unitNumber: customer.addresses[0].unitNumber,
            city: customer.addresses[0].city,
            province: customer.addresses[0].province,
            postalCode: customer.addresses[0].postalCode,
            country: customer.addresses[0].country,
          }
        : null,
    },
  });
}
