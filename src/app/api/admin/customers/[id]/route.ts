import { NextResponse } from "next/server";
import { OrderStatus } from "@prisma/client";
import { getStaffSession } from "@/lib/admin/session";
import { prisma } from "@/lib/db";

type AddressBody = {
  id?: string | null;
  label?: string | null;
  line1: string;
  line2?: string | null;
  unitNumber?: string | null;
  city: string;
  province: string;
  postalCode: string;
  country?: string;
  isDefault?: boolean;
};

function addressesEqual(
  a: Record<string, unknown> | null | undefined,
  b: {
    line1: string;
    line2?: string | null;
    unitNumber?: string | null;
    city: string;
    province: string;
    postalCode: string;
    country?: string;
  },
) {
  if (!a) return false;
  return (
    String(a.line1 ?? "") === b.line1 &&
    String(a.line2 ?? "") === String(b.line2 ?? "") &&
    String(a.unitNumber ?? "") === String(b.unitNumber ?? "") &&
    String(a.city ?? "") === b.city &&
    String(a.province ?? "") === b.province &&
    String(a.postalCode ?? "") === b.postalCode &&
    String(a.country ?? "ZA") === (b.country || "ZA")
  );
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await request.json();

  const existing = await prisma.customer.findUnique({
    where: { id },
    include: { addresses: true },
  });
  if (!existing) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

  const firstName = body.firstName != null ? String(body.firstName).trim() : existing.firstName;
  const lastName = body.lastName != null ? String(body.lastName).trim() : existing.lastName;
  const phone = body.phone != null ? String(body.phone).trim() || null : existing.phone;
  const email =
    body.email != null ? String(body.email).trim().toLowerCase() : existing.email;

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  if (email !== existing.email) {
    const clash = await prisma.customer.findUnique({ where: { email } });
    if (clash && clash.id !== id) {
      return NextResponse.json({ error: "Another customer already uses that email" }, { status: 400 });
    }
  }

  const syncOpenOrders = body.syncOpenOrders !== false;
  const addressInput = body.address as AddressBody | null | undefined;

  try {
    const customer = await prisma.$transaction(async (tx) => {
      const updated = await tx.customer.update({
        where: { id },
        data: {
          firstName: firstName || null,
          lastName: lastName || null,
          phone,
          email,
        },
      });

      let savedAddress = null as Awaited<ReturnType<typeof tx.customerAddress.update>> | null;

      if (addressInput?.line1 && addressInput.city && addressInput.province && addressInput.postalCode) {
        const addressData = {
          label: addressInput.label?.trim() || "Shipping",
          line1: addressInput.line1.trim(),
          line2: addressInput.line2?.trim() || null,
          unitNumber: addressInput.unitNumber?.trim() || null,
          city: addressInput.city.trim(),
          province: addressInput.province.trim(),
          postalCode: addressInput.postalCode.trim(),
          country: addressInput.country?.trim() || "ZA",
          isDefault: addressInput.isDefault !== false,
        };

        if (addressInput.id) {
          const owned = await tx.customerAddress.findFirst({
            where: { id: addressInput.id, customerId: id },
          });
          if (!owned) throw new Error("Address not found for this customer");
          savedAddress = await tx.customerAddress.update({
            where: { id: owned.id },
            data: addressData,
          });
        } else {
          const defaultExisting = await tx.customerAddress.findFirst({
            where: { customerId: id, isDefault: true },
          });
          if (defaultExisting) {
            savedAddress = await tx.customerAddress.update({
              where: { id: defaultExisting.id },
              data: addressData,
            });
          } else {
            savedAddress = await tx.customerAddress.create({
              data: { customerId: id, ...addressData },
            });
          }
        }

        if (syncOpenOrders && savedAddress) {
          const openOrders = await tx.order.findMany({
            where: {
              customerId: id,
              status: {
                notIn: [OrderStatus.CANCELLED, OrderStatus.REFUNDED],
              },
            },
            select: {
              id: true,
              shippingAddress: true,
              billingAddress: true,
            },
          });

          const shippingPayload = {
            line1: savedAddress.line1,
            line2: savedAddress.line2,
            unitNumber: savedAddress.unitNumber,
            city: savedAddress.city,
            province: savedAddress.province,
            postalCode: savedAddress.postalCode,
            country: savedAddress.country,
          };

          for (const order of openOrders) {
            const billing = (order.billingAddress ?? null) as Record<string, unknown> | null;
            const shipping = (order.shippingAddress ?? null) as Record<string, unknown> | null;
            const billingWasSame =
              !billing ||
              addressesEqual(billing, {
                line1: String(shipping?.line1 ?? ""),
                line2: (shipping?.line2 as string | null) ?? null,
                unitNumber: (shipping?.unitNumber as string | null) ?? null,
                city: String(shipping?.city ?? ""),
                province: String(shipping?.province ?? ""),
                postalCode: String(shipping?.postalCode ?? ""),
                country: String(shipping?.country ?? "ZA"),
              }) ||
              addressesEqual(billing, shippingPayload);

            await tx.order.update({
              where: { id: order.id },
              data: {
                email,
                phone: phone ?? undefined,
                shippingAddress: shippingPayload,
                billingAddress: billingWasSame
                  ? {
                      ...shippingPayload,
                      firstName: firstName || null,
                      lastName: lastName || null,
                      companyName: (billing?.companyName as string | null) ?? null,
                      vatNumber: (billing?.vatNumber as string | null) ?? null,
                    }
                  : billing
                    ? {
                        ...billing,
                        firstName: firstName || (billing.firstName as string | null) || null,
                        lastName: lastName || (billing.lastName as string | null) || null,
                      }
                    : undefined,
              },
            });
          }
        }
      } else if (syncOpenOrders && (email !== existing.email || phone !== existing.phone)) {
        await tx.order.updateMany({
          where: {
            customerId: id,
            status: { notIn: [OrderStatus.CANCELLED, OrderStatus.REFUNDED] },
          },
          data: {
            email,
            phone: phone ?? undefined,
          },
        });
      }

      return tx.customer.findUniqueOrThrow({
        where: { id },
        include: {
          addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }] },
          orders: { orderBy: { createdAt: "desc" }, take: 20 },
        },
      });
    });

    return NextResponse.json({ customer });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not update customer" },
      { status: 400 },
    );
  }
}
