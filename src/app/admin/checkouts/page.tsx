import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/config/store";
import { abandonStaleOpenCheckouts } from "@/lib/checkouts/service";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { MarkAbandonedButton } from "@/components/admin/MarkAbandonedButton";
import { SendRecoveryEmailButton } from "@/components/admin/SendRecoveryEmailButton";

export default async function AbandonedCheckoutsPage() {
  await requireStaffOrRedirect();
  await abandonStaleOpenCheckouts();

  const checkouts = await prisma.checkout.findMany({
    where: { status: { in: ["OPEN", "ABANDONED"] } },
    orderBy: { updatedAt: "desc" },
    include: {
      lines: true,
      customer: {
        include: {
          addresses: { where: { isDefault: true }, take: 1 },
        },
      },
    },
    take: 100,
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Abandoned checkouts"
        description="Carts synced from checkout or signed-in shoppers. Open carts idle for 30+ minutes are marked abandoned automatically."
      />
      <AdminCard>
        {checkouts.length === 0 ? (
          <div className="space-y-2 text-sm text-[#6d7175]">
            <p>No open or abandoned checkouts.</p>
            <p>
              A checkout appears here when a signed-in customer has items in their cart, or a
              guest enters their email on checkout. Then you can send a reminder with an optional
              discount from Discounts.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {checkouts.map((c) => {
              const email = c.email ?? c.customer?.email ?? null;
              const name =
                [c.customer?.firstName, c.customer?.lastName].filter(Boolean).join(" ") ||
                null;
              const address = c.customer?.addresses[0];
              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-[#e1e3e5] bg-[#fafbfb] p-4"
                >
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-[#202223]">
                          {name || email || "Guest cart"}
                        </p>
                        <span className="rounded-md bg-white px-2 py-0.5 text-xs capitalize text-[#6d7175] ring-1 ring-[#e1e3e5]">
                          {c.status.toLowerCase()}
                        </span>
                        {c.customerId && (
                          <Link
                            href={`/admin/customers/${c.customerId}`}
                            className="text-xs text-[#08546C] hover:underline"
                          >
                            View customer
                          </Link>
                        )}
                      </div>
                      <div className="text-sm text-[#6d7175]">
                        <p>{email || "No email yet"}</p>
                        {c.customer?.phone && <p>{c.customer.phone}</p>}
                        {address && (
                          <p>
                            {[address.line1, address.city, address.province, address.postalCode]
                              .filter(Boolean)
                              .join(", ")}
                          </p>
                        )}
                      </div>
                      <ul className="text-sm text-[#202223]">
                        {c.lines.map((line) => (
                          <li key={line.id}>
                            {line.title} × {line.quantity} —{" "}
                            <span className="tabular-nums">
                              {formatMoney(line.priceMinor * line.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="text-sm">
                        Total{" "}
                        <span className="font-medium tabular-nums">
                          {formatMoney(c.totalMinor)}
                        </span>
                        {(c.recoveryDiscountCode || c.discountCode) && (
                          <span className="text-[#6d7175]">
                            {" "}
                            · code {c.recoveryDiscountCode || c.discountCode}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-[#6d7175]">
                        Updated {c.updatedAt.toLocaleString("en-ZA")}
                        {c.recoverySentAt
                          ? ` · Reminder sent ${c.recoverySentAt.toLocaleString("en-ZA")}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                      {c.status === "OPEN" && <MarkAbandonedButton checkoutId={c.id} />}
                      <SendRecoveryEmailButton
                        checkoutId={c.id}
                        email={email}
                        initialDiscountCode={c.recoveryDiscountCode || c.discountCode}
                      />
                      {email && (
                        <Link
                          href={`/admin/orders/new?email=${encodeURIComponent(email)}`}
                          className="text-sm text-[#08546C] hover:underline"
                        >
                          Create order
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminCard>
    </div>
  );
}
