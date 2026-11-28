import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  await requireStaffOrRedirect();
  const { status, q } = await searchParams;

  const orders = await prisma.order.findMany({
    where: {
      ...(status ? { status: status as never } : {}),
      ...(q
        ? {
            OR: [
              { email: { contains: q, mode: "insensitive" } },
              { reference: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      number: true,
      reference: true,
      createdAt: true,
      email: true,
      channel: true,
      financialStatus: true,
      fulfillmentStatus: true,
      totalMinor: true,
    },
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Orders"
        description="Online and manual orders, drafts and invoices."
        actions={
          <Link
            href="/admin/orders/new"
            className="rounded-lg bg-[#08546C] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#064456]"
          >
            Create order
          </Link>
        }
      />

      <form className="flex flex-wrap gap-2">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search email or reference"
          className="w-full max-w-sm rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PENDING_PAYMENT">Pending payment</option>
          <option value="PAID">Paid</option>
          <option value="PROCESSING">Processing</option>
          <option value="FULFILLED">Fulfilled</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        <button type="submit" className="rounded-lg border border-[#c9cccf] bg-white px-3 py-2 text-sm">
          Filter
        </button>
      </form>

      <AdminCard>
        {orders.length === 0 ? (
          <p className="text-sm text-[#6d7175]">No orders yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#6d7175]">
                <tr>
                  <th className="pb-2 font-medium">Order</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Channel</th>
                  <th className="pb-2 font-medium">Payment</th>
                  <th className="pb-2 font-medium">Fulfillment</th>
                  <th className="pb-2 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-medium text-[#08546C] hover:underline">
                        #{o.number}
                      </Link>
                      <p className="text-xs text-[#6d7175]">{o.reference}</p>
                    </td>
                    <td className="py-3 text-[#6d7175]">{o.createdAt.toLocaleString("en-ZA")}</td>
                    <td className="py-3">{o.email}</td>
                    <td className="py-3 capitalize">{o.channel.toLowerCase()}</td>
                    <td className="py-3 capitalize">{o.financialStatus.toLowerCase().replaceAll("_", " ")}</td>
                    <td className="py-3 capitalize">{o.fulfillmentStatus.toLowerCase().replaceAll("_", " ")}</td>
                    <td className="py-3 text-right tabular-nums">{formatMoney(o.totalMinor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
