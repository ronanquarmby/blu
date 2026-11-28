import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { backfillMissingInvoices } from "@/lib/invoices/service";

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireStaffOrRedirect();
  await backfillMissingInvoices(100);
  const { status } = await searchParams;
  const filter =
    status === "ISSUED" ||
    status === "PAID" ||
    status === "PARTIALLY_PAID" ||
    status === "OVERDUE" ||
    status === "VOID" ||
    status === "DRAFT"
      ? status
      : undefined;

  const invoices = await prisma.invoice.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: { createdAt: "desc" },
    include: {
      order: { select: { id: true, number: true, email: true, reference: true } },
      customer: { select: { firstName: true, lastName: true, email: true } },
    },
    take: 200,
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Invoices"
        description="View, open and download invoices issued for Blu orders."
      />

      <div className="flex flex-wrap gap-2 text-sm">
        {[
          { href: "/admin/invoices", label: "All" },
          { href: "/admin/invoices?status=ISSUED", label: "Issued" },
          { href: "/admin/invoices?status=PAID", label: "Paid" },
          { href: "/admin/invoices?status=OVERDUE", label: "Overdue" },
        ].map((tab) => {
          const active =
            (!filter && tab.label === "All") ||
            (filter && tab.href.endsWith(`status=${filter}`));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`rounded-lg px-3 py-1.5 ${
                active
                  ? "bg-[#08546C] text-white"
                  : "border border-[#c9cccf] bg-white text-[#202223] hover:bg-[#f6f6f7]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <AdminCard>
        {invoices.length === 0 ? (
          <p className="text-sm text-[#6d7175]">
            No invoices yet. Issue one from an order, or complete a checkout — invoices are
            created with each order.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-[#6d7175]">
                <tr>
                  <th className="pb-2 pr-3">Invoice</th>
                  <th className="pb-2 pr-3">Customer</th>
                  <th className="pb-2 pr-3">Order</th>
                  <th className="pb-2 pr-3">Status</th>
                  <th className="pb-2 pr-3 text-right">Total</th>
                  <th className="pb-2 text-right">Issued</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {invoices.map((inv) => {
                  const customerLabel =
                    [inv.customer?.firstName, inv.customer?.lastName].filter(Boolean).join(" ") ||
                    inv.customer?.email ||
                    inv.order.email;
                  return (
                    <tr key={inv.id}>
                      <td className="py-3 pr-3">
                        <Link
                          href={`/admin/invoices/${inv.id}`}
                          className="font-medium text-[#08546C] hover:underline"
                        >
                          {inv.number}
                        </Link>
                      </td>
                      <td className="py-3 pr-3">
                        <p>{customerLabel}</p>
                        <p className="text-xs text-[#6d7175]">{inv.order.email}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <Link
                          href={`/admin/orders/${inv.order.id}`}
                          className="text-[#08546C] hover:underline"
                        >
                          #{inv.order.number}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 capitalize">
                        {inv.status.toLowerCase().replaceAll("_", " ")}
                      </td>
                      <td className="py-3 pr-3 text-right tabular-nums">
                        {formatMoney(inv.totalMinor)}
                      </td>
                      <td className="py-3 text-right text-[#6d7175]">
                        {(inv.issuedAt ?? inv.createdAt).toLocaleDateString("en-ZA")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>
    </div>
  );
}
