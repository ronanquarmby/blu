import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OrderActions } from "@/components/admin/OrderActions";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffOrRedirect();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      lines: true,
      payments: { orderBy: { createdAt: "desc" } },
      invoices: { orderBy: { createdAt: "desc" } },
      events: { orderBy: { createdAt: "desc" } },
      fulfillments: true,
      customer: true,
      createdBy: true,
    },
  });
  if (!order) notFound();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={`Order #${order.number}`}
        description={`${order.reference} · ${order.channel.toLowerCase()} · ${order.createdAt.toLocaleString("en-ZA")}`}
        breadcrumbs={[
          { href: "/admin/orders", label: "Orders" },
          { label: `#${order.number}` },
        ]}
        actions={
          <OrderActions
            orderId={order.id}
            totalMinor={order.totalMinor}
            financialStatus={order.financialStatus}
            orderStatus={order.status}
            invoiceId={order.invoices[0]?.id}
          />
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <AdminCard title="Line items">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-[#6d7175]">
                <tr>
                  <th className="pb-2">Item</th>
                  <th className="pb-2">Qty</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e1e3e5]">
                {order.lines.map((line) => (
                  <tr key={line.id}>
                    <td className="py-2">
                      <p className="font-medium">{line.title}</p>
                      {line.sku && <p className="text-xs text-[#6d7175]">{line.sku}</p>}
                    </td>
                    <td className="py-2 tabular-nums">{line.quantity}</td>
                    <td className="py-2 text-right tabular-nums">{formatMoney(line.totalMinor)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-4 space-y-1 border-t border-[#e1e3e5] pt-3 text-sm">
              <Row label="Subtotal" value={formatMoney(order.subtotalMinor)} />
              <Row label="Shipping" value={formatMoney(order.shippingMinor)} />
              <Row label="Discount" value={`−${formatMoney(order.discountMinor)}`} />
              <Row label="Total" value={formatMoney(order.totalMinor)} strong />
            </div>
          </AdminCard>

          <AdminCard title="Timeline">
            {order.events.length === 0 ? (
              <p className="text-sm text-[#6d7175]">No events yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {order.events.map((ev) => (
                  <li key={ev.id} className="flex gap-3">
                    <span className="w-36 shrink-0 text-[#6d7175]">
                      {ev.createdAt.toLocaleString("en-ZA")}
                    </span>
                    <span>{ev.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>
        </div>

        <div className="space-y-4">
          <AdminCard title="Customer">
            <p className="text-sm font-medium">{order.email}</p>
            {order.phone && <p className="text-sm text-[#6d7175]">{order.phone}</p>}
            {order.customer && (
              <Link
                href={`/admin/customers/${order.customer.id}`}
                className="mt-2 inline-block text-sm text-[#08546C] hover:underline"
              >
                View customer
              </Link>
            )}
            {order.note && (
              <p className="mt-3 rounded-lg bg-[#f6f6f7] p-2 text-sm text-[#6d7175]">{order.note}</p>
            )}
          </AdminCard>

          <AdminCard title="Status">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#6d7175]">Order</dt>
                <dd className="capitalize">{order.status.toLowerCase().replaceAll("_", " ")}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6d7175]">Payment</dt>
                <dd className="capitalize">{order.financialStatus.toLowerCase().replaceAll("_", " ")}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#6d7175]">Fulfillment</dt>
                <dd className="capitalize">{order.fulfillmentStatus.toLowerCase().replaceAll("_", " ")}</dd>
              </div>
            </dl>
          </AdminCard>

          <AdminCard title="Invoices">
            {order.invoices.length === 0 ? (
              <p className="text-sm text-[#6d7175]">No invoices yet.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {order.invoices.map((inv) => (
                  <li key={inv.id} className="flex items-center justify-between gap-2">
                    <div>
                      <Link
                        href={`/admin/invoices/${inv.id}`}
                        className="font-medium text-[#08546C] hover:underline"
                      >
                        {inv.number}
                      </Link>
                      <p className="text-xs capitalize text-[#6d7175]">
                        {inv.status.toLowerCase().replaceAll("_", " ")}
                      </p>
                    </div>
                    <span className="tabular-nums">{formatMoney(inv.totalMinor)}</span>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>

          <AdminCard title="Payments">
            {order.payments.length === 0 ? (
              <p className="text-sm text-[#6d7175]">No payments recorded.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {order.payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-2">
                    <span>
                      {p.method} · {p.createdAt.toLocaleDateString("en-ZA")}
                    </span>
                    <span className="tabular-nums">{formatMoney(p.amountMinor)}</span>
                  </li>
                ))}
              </ul>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "font-semibold" : ""}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
