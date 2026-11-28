import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { listDiscounts } from "@/lib/discounts/service";
import { formatMoney } from "@/lib/config/store";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DiscountForm } from "@/components/admin/DiscountForm";
import { DiscountRowActions } from "@/components/admin/DiscountRowActions";

function formatWindow(startsAt: Date | null, endsAt: Date | null) {
  if (!startsAt && !endsAt) return "No end date";
  const fmt = (d: Date) => d.toLocaleString("en-ZA", { dateStyle: "medium", timeStyle: "short" });
  if (startsAt && endsAt) return `${fmt(startsAt)} → ${fmt(endsAt)}`;
  if (startsAt) return `From ${fmt(startsAt)}`;
  return `Until ${fmt(endsAt!)}`;
}

export default async function DiscountsPage() {
  await requireStaffOrRedirect();
  const discounts = await listDiscounts();

  return (
    <div className="space-y-5">
      <AdminPageHeader title="Discounts" description="Promo codes and cart discounts." />
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AdminCard>
            {discounts.length === 0 ? (
              <p className="text-sm text-[#6d7175]">No discounts yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs uppercase text-[#6d7175]">
                    <tr>
                      <th className="pb-2">Code</th>
                      <th className="pb-2">Type</th>
                      <th className="pb-2">Value</th>
                      <th className="pb-2">Customers</th>
                      <th className="pb-2">Validity</th>
                      <th className="pb-2">Usage</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e1e3e5]">
                    {discounts.map((d) => (
                      <tr key={d.id} className={d.active ? undefined : "opacity-60"}>
                        <td className="py-3 font-medium">{d.code}</td>
                        <td className="py-3 capitalize">
                          {d.type.toLowerCase().replaceAll("_", " ")}
                        </td>
                        <td className="py-3 tabular-nums">
                          {d.type === "PERCENTAGE"
                            ? `${d.valuePercent ?? 0}%`
                            : d.type === "FIXED_AMOUNT"
                              ? formatMoney(d.valueMinor ?? 0)
                              : "Free shipping"}
                        </td>
                        <td className="py-3 text-[#6d7175]">
                          <div>
                            {(d.allowedEmails ?? []).length === 0 ? (
                              "Everyone"
                            ) : (
                              <span title={(d.allowedEmails ?? []).join(", ")}>
                                {(d.allowedEmails ?? []).length} restricted
                              </span>
                            )}
                          </div>
                          {(d.oncePerCustomer ?? true) && (
                            <div className="text-xs">1× per email</div>
                          )}
                        </td>
                        <td className="py-3 text-xs text-[#6d7175]">
                          {formatWindow(d.startsAt, d.endsAt)}
                        </td>
                        <td className="py-3 tabular-nums">
                          {d.usedCount}
                          {d.usageLimit != null ? ` / ${d.usageLimit}` : ""}
                        </td>
                        <td className="py-3">{d.active ? "Active" : "Inactive"}</td>
                        <td className="py-3">
                          <DiscountRowActions id={d.id} code={d.code} active={d.active} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </AdminCard>
        </div>
        <AdminCard title="Create discount">
          <DiscountForm />
        </AdminCard>
      </div>
    </div>
  );
}
