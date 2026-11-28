import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireStaffOrRedirect();
  const { q } = await searchParams;
  const customers = await prisma.customer.findMany({
    where: q
      ? {
          OR: [
            { email: { contains: q, mode: "insensitive" } },
            { firstName: { contains: q, mode: "insensitive" } },
            { lastName: { contains: q, mode: "insensitive" } },
            { phone: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { orders: true } },
      addresses: { orderBy: [{ isDefault: "desc" }, { id: "asc" }], take: 1 },
    },
    take: 100,
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader title="Customers" />
      <form>
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search customers"
          className="w-full max-w-md rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"
        />
      </form>
      <AdminCard>
        {customers.length === 0 ? (
          <p className="text-sm text-[#6d7175]">No customers yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-[#6d7175]">
              <tr>
                <th className="pb-2">Customer</th>
                <th className="pb-2">Phone</th>
                <th className="pb-2">Delivery</th>
                <th className="pb-2">Orders</th>
                <th className="pb-2">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e1e3e5]">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="py-3">
                    <Link href={`/admin/customers/${c.id}`} className="font-medium text-[#08546C] hover:underline">
                      {[c.firstName, c.lastName].filter(Boolean).join(" ") || c.email}
                    </Link>
                    <p className="text-xs text-[#6d7175]">{c.email}</p>
                  </td>
                  <td className="py-3">{c.phone ?? "—"}</td>
                  <td className="py-3 text-[#6d7175]">
                    {c.addresses[0]
                      ? `${c.addresses[0].city}, ${c.addresses[0].province}`
                      : "—"}
                  </td>
                  <td className="py-3 tabular-nums">{c._count.orders}</td>
                  <td className="py-3 text-[#6d7175]">{c.createdAt.toLocaleDateString("en-ZA")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </AdminCard>
    </div>
  );
}
