import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { listShippingProviders } from "@/lib/shipping";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ShippingRateForm } from "@/components/admin/ShippingRateForm";
import { ShippingRatesTable } from "@/components/admin/ShippingRatesTable";

export default async function ShippingSettingsPage() {
  await requireStaffOrRedirect();
  const zones = await prisma.shippingZone.findMany({
    include: { rates: { orderBy: { name: "asc" } } },
    orderBy: { name: "asc" },
  });
  const providers = listShippingProviders();
  const configured = await Promise.all(
    providers.map(async (p) => ({ id: p.id, label: p.label, ready: await p.isConfigured() })),
  );

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Shipping"
        description="Manual rates now; Bob Go plugs in via the provider interface."
        breadcrumbs={[
          { href: "/admin/settings", label: "Settings" },
          { label: "Shipping" },
        ]}
      />

      <AdminCard title="Providers">
        <ul className="space-y-2 text-sm">
          {configured.map((p) => (
            <li key={p.id} className="flex items-center justify-between rounded-lg border border-[#e1e3e5] px-3 py-2">
              <span>{p.label}</span>
              <span className={p.ready ? "text-emerald-700" : "text-[#6d7175]"}>
                {p.ready ? "Configured" : "Not configured"}
              </span>
            </li>
          ))}
        </ul>
      </AdminCard>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {zones.map((zone) => (
            <AdminCard key={zone.id} title={zone.name}>
              <p className="mb-3 text-xs text-[#6d7175]">
                Countries: {zone.countries.join(", ")} · Only rates marked Shown appear at
                checkout.
              </p>
              <ShippingRatesTable
                rates={zone.rates.map((rate) => ({
                  id: rate.id,
                  name: rate.name,
                  priceMinor: rate.priceMinor,
                  active: rate.active,
                }))}
              />
            </AdminCard>
          ))}
        </div>
        <AdminCard title="Add rate">
          <ShippingRateForm zones={zones.map((z) => ({ id: z.id, name: z.name }))} />
        </AdminCard>
      </div>
    </div>
  );
}
