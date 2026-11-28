import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export type PublicCustomer = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  defaultAddress: {
    line1: string;
    line2: string | null;
    unitNumber: string | null;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  } | null;
};

function toPublic(customer: {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  addresses?: Array<{
    line1: string;
    line2: string | null;
    unitNumber?: string | null;
    city: string;
    province: string;
    postalCode: string;
    country: string;
  }>;
}): PublicCustomer {
  const address = customer.addresses?.[0] ?? null;
  return {
    id: customer.id,
    email: customer.email,
    firstName: customer.firstName,
    lastName: customer.lastName,
    phone: customer.phone,
    defaultAddress: address
      ? {
          line1: address.line1,
          line2: address.line2,
          unitNumber: address.unitNumber ?? null,
          city: address.city,
          province: address.province,
          postalCode: address.postalCode,
          country: address.country,
        }
      : null,
  };
}

export async function registerCustomer(input: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}) {
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  if (!email || !password || password.length < 8) {
    throw new Error("Email and a password of at least 8 characters are required.");
  }

  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing?.passwordHash) {
    throw new Error("An account with this email already exists. Please sign in.");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const customer = existing
    ? await prisma.customer.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          firstName: input.firstName?.trim() || existing.firstName,
          lastName: input.lastName?.trim() || existing.lastName,
          phone: input.phone?.trim() || existing.phone,
        },
        include: {
          addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }], take: 1 },
        },
      })
    : await prisma.customer.create({
        data: {
          email,
          passwordHash,
          firstName: input.firstName?.trim() || undefined,
          lastName: input.lastName?.trim() || undefined,
          phone: input.phone?.trim() || undefined,
        },
        include: {
          addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }], take: 1 },
        },
      });

  return toPublic(customer);
}

export async function loginCustomer(emailRaw: string, password: string) {
  const email = emailRaw.trim().toLowerCase();
  if (!email || !password) {
    throw new Error("Email and password are required.");
  }

  const customer = await prisma.customer.findUnique({
    where: { email },
    include: {
      addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }], take: 1 },
    },
  });

  if (!customer?.passwordHash || !(await bcrypt.compare(password, customer.passwordHash))) {
    throw new Error("Invalid email or password.");
  }

  return toPublic(customer);
}

export type ShippingAddressInput = {
  line1: string;
  line2?: string | null;
  unitNumber?: string | null;
  city: string;
  province: string;
  postalCode: string;
  country?: string;
};

export async function findOrLinkGuestCustomer(input: {
  email: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  customerId?: string | null;
}) {
  const contact = {
    firstName: input.firstName?.trim() || undefined,
    lastName: input.lastName?.trim() || undefined,
    phone: input.phone?.trim() || undefined,
  };

  if (input.customerId) {
    const byId = await prisma.customer.findUnique({ where: { id: input.customerId } });
    if (byId) {
      return prisma.customer.update({
        where: { id: byId.id },
        data: {
          firstName: contact.firstName || byId.firstName,
          lastName: contact.lastName || byId.lastName,
          phone: contact.phone || byId.phone,
          email: input.email.trim().toLowerCase() || byId.email,
        },
      });
    }
  }

  const email = input.email.trim().toLowerCase();
  const existing = await prisma.customer.findUnique({ where: { email } });
  if (existing) {
    return prisma.customer.update({
      where: { id: existing.id },
      data: {
        firstName: contact.firstName || existing.firstName,
        lastName: contact.lastName || existing.lastName,
        phone: contact.phone || existing.phone,
      },
    });
  }

  return prisma.customer.create({
    data: {
      email,
      firstName: contact.firstName,
      lastName: contact.lastName,
      phone: contact.phone,
    },
  });
}

/** Create or update the customer's default shipping address from checkout. */
export async function upsertCustomerShippingAddress(
  customerId: string,
  shipping: ShippingAddressInput,
) {
  const unitNumber = shipping.unitNumber?.trim() || null;
  const line2 =
    shipping.line2?.trim() ||
    (unitNumber ? `Unit ${unitNumber}` : null);

  const data = {
    label: "Shipping",
    line1: shipping.line1.trim(),
    line2,
    unitNumber,
    city: shipping.city.trim(),
    province: shipping.province.trim(),
    postalCode: shipping.postalCode.trim(),
    country: (shipping.country?.trim() || "ZA").slice(0, 2).toUpperCase(),
    isDefault: true,
  };

  const existingDefault = await prisma.customerAddress.findFirst({
    where: { customerId, isDefault: true },
  });
  if (existingDefault) {
    return prisma.customerAddress.update({
      where: { id: existingDefault.id },
      data,
    });
  }

  const anyAddress = await prisma.customerAddress.findFirst({
    where: { customerId },
    orderBy: { id: "asc" },
  });
  if (anyAddress) {
    return prisma.customerAddress.update({
      where: { id: anyAddress.id },
      data,
    });
  }

  return prisma.customerAddress.create({
    data: { customerId, ...data },
  });
}
