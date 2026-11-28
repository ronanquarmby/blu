import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CustomerEditor } from "@/components/admin/CustomerEditor";

type ShippingJson = {
  line1?: string;
  line2?: string | null;
  unitNumber?: string | null;
  city?: string;
  province?: string;
  postalCode?: string;
  country?: string;
};

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffOrRedirect();
  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      orders: { orderBy: { createdAt: "desc" }, take: 20 },
      addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }] },
    },
  });
  if (!customer) notFound();

  const primaryAddress = customer.addresses[0] ?? null;
  const fallbackShipping = customer.orders
    .map((o) => o.shippingAddress as ShippingJson | null)
    .find((a) => a && (a.line1 || a.city));

  const editorAddress = primaryAddress
    ? {
        id: primaryAddress.id,
        label: primaryAddress.label,
        line1: primaryAddress.line1,
        line2: primaryAddress.line2 ?? "",
        unitNumber: primaryAddress.unitNumber ?? "",
        city: primaryAddress.city,
        province: primaryAddress.province,
        postalCode: primaryAddress.postalCode,
        country: primaryAddress.country,
        isDefault: primaryAddress.isDefault,
      }
    : fallbackShipping
      ? {
          line1: fallbackShipping.line1 ?? "",
          line2: fallbackShipping.line2 ?? "",
          unitNumber: fallbackShipping.unitNumber ?? "",
          city: fallbackShipping.city ?? "",
          province: fallbackShipping.province ?? "",
          postalCode: fallbackShipping.postalCode ?? "",
          country: fallbackShipping.country ?? "ZA",
          label: "Shipping",
          isDefault: true,
        }
      : null;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={[customer.firstName, customer.lastName].filter(Boolean).join(" ") || customer.email}
        description={customer.email}
        breadcrumbs={[
          { href: "/admin/customers", label: "Customers" },
          { label: customer.email },
        ]}
      />

      <CustomerEditor
        customerId={customer.id}
        initial={{
          firstName: customer.firstName ?? "",
          lastName: customer.lastName ?? "",
          email: customer.email,
          phone: customer.phone ?? "",
          accountLabel: customer.passwordHash ? "Registered" : "Guest",
          orderCount: customer.orders.length,
          address: editorAddress,
        }}
      />

      <AdminCard title="Orders" className="lg:col-span-3">
        {customer.orders.length === 0 ? (
          <p className="text-sm text-[#6d7175]">No orders.</p>
        ) : (
          <ul className="divide-y divide-[#e1e3e5] text-sm">
            {customer.orders.map((o) => (
              <li key={o.id} className="flex items-center justify-between py-2">
                <Link href={`/admin/orders/${o.id}`} className="text-[#08546C] hover:underline">
                  #{o.number}
                </Link>
                <span className="tabular-nums">{formatMoney(o.totalMinor)}</span>
              </li>
            ))}
          </ul>
        )}
      </AdminCard>
    </div>
  );
}
