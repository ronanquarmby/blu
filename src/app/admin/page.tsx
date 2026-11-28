import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default async function AdminHomePage() {
  await requireStaffOrRedirect();

  const [productCount, orderCount, openCheckouts, recentOrders, unpaidInvoices, newMessages] =
    await Promise.all([
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.order.count({ where: { status: { not: "DRAFT" } } }),
      prisma.checkout.count({ where: { status: { in: ["OPEN", "ABANDONED"] } } }),
      prisma.order.findMany({
        where: { status: { not: "DRAFT" } },
        orderBy: { createdAt: "desc" },
        take: 8,
        include: { customer: true },
      }),
      prisma.invoice.count({ where: { status: { in: ["ISSUED", "PARTIALLY_PAID", "OVERDUE"] } } }),
      prisma.contactMessage.count({ where: { status: "NEW" } }),
    ]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Home"
        description="Overview of catalogue, orders and checkouts."
        actions={
          <Link
            href="/admin/orders/new"
            className="rounded-lg bg-[#08546C] px-3.5 py-2 text-sm font-medium text-white hover:bg-[#064456]"
          >
            Create order
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Active products" value={String(productCount)} href="/admin/products" />
        <Stat label="Orders" value={String(orderCount)} href="/admin/orders" />
        <Stat label="Open / abandoned carts" value={String(openCheckouts)} href="/admin/checkouts" />
        <Stat label="Unpaid invoices" value={String(unpaidInvoices)} href="/admin/invoices?status=ISSUED" />
        <Stat label="New messages" value={String(newMessages)} href="/admin/messages?status=NEW" />
      </div>

      <AdminCard
        title="Recent orders"
        actions={
          <Link href="/admin/orders" className="text-sm text-[#08546C] hover:underline">
            View all
          </Link>
        }
      >
        {recentOrders.length === 0 ? (
          <p className="text-sm text-[#6d7175]">No orders yet. Create a manual order to get started.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#6d7175]">
                <tr>
                  <th className="pb-2 font-medium">Order</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5">
                      <Link href={`/admin/orders/${o.id}`} className="font-medium text-[#08546C] hover:underline">
                        #{o.number}
                      </Link>
                    </td>
                    <td className="py-2.5 text-[#6d7175]">{o.createdAt.toLocaleDateString("en-ZA")}</td>
                    <td className="py-2.5">{o.email}</td>
                    <td className="py-2.5">
                      <StatusPill label={o.status} />
                    </td>
                    <td className="py-2.5 text-right tabular-nums">{formatMoney(o.totalMinor)}</td>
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

function Stat({ label, value, href }: { label: string; value: string; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-xl border border-[#e1e3e5] bg-white p-4 shadow-sm transition hover:border-[#a0bacc]"
    >
      <p className="text-xs uppercase tracking-[0.14em] text-[#6d7175]">{label}</p>
      <p className="mt-2 text-3xl font-semibold tabular-nums">{value}</p>
    </Link>
  );
}

function StatusPill({ label }: { label: string }) {
  return (
    <span className="inline-flex rounded-full bg-[#f1f2f4] px-2 py-0.5 text-xs font-medium text-[#202223]">
      {label.replaceAll("_", " ").toLowerCase()}
    </span>
  );
}
