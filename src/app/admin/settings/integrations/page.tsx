import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { getStorageDriver } from "@/lib/db";
import { isEmailConfigured, getEmailConfig } from "@/lib/email/config";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { IntegrationToggle } from "@/components/admin/IntegrationToggle";

const rows = [
  {
    type: "shipping",
    provider: "bobgo",
    label: "Bob Go",
    description: "Courier quotes, labels and tracking. Credentials stored when provided.",
  },
  {
    type: "payments",
    provider: "payfast",
    label: "PayFast",
    description: "ZAR card/EFT gateway (storefront checkout).",
  },
  {
    type: "payments",
    provider: "peach",
    label: "Peach Payments",
    description: "Alternative ZAR gateway adapter.",
  },
] as const;

export default async function IntegrationsPage() {
  await requireStaffOrRedirect();

  const integrations = await prisma.integration.findMany({ orderBy: { provider: "asc" } });
  const byKey = new Map(integrations.map((i) => [`${i.type}:${i.provider}`, i]));
  const email = getEmailConfig();
  const emailReady = isEmailConfigured();

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Integrations"
        description="Plugins and external services. Switch hosts via env — no admin rewrite."
        breadcrumbs={[
          { href: "/admin/settings", label: "Settings" },
          { label: "Integrations" },
        ]}
      />

      <AdminCard title="Environment">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[#6d7175]">Database</dt>
            <dd className="font-medium">Postgres via DATABASE_URL</dd>
          </div>
          <div>
            <dt className="text-[#6d7175]">Storage driver</dt>
            <dd className="font-medium">{getStorageDriver()}</dd>
          </div>
          <div>
            <dt className="text-[#6d7175]">Payment provider</dt>
            <dd className="font-medium">{process.env.PAYMENT_PROVIDER ?? "test"}</dd>
          </div>
          <div>
            <dt className="text-[#6d7175]">Supabase switch</dt>
            <dd className="font-medium">Point DATABASE_URL at Supabase Postgres</dd>
          </div>
        </dl>
      </AdminCard>

      <AdminCard title="Email (Resend)">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[#6d7175]">Status</dt>
            <dd className="font-medium">
              {emailReady ? "Configured — ready to send" : "Not configured — emails are skipped"}
            </dd>
          </div>
          <div>
            <dt className="text-[#6d7175]">From</dt>
            <dd className="font-medium">{email.fromEmail || "Set RESEND_FROM_EMAIL"}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-[#6d7175]">Go-live</dt>
            <dd className="mt-1 text-[#6d7175]">
              Add a verified custom domain in Resend, then set{" "}
              <code className="rounded bg-[#f6f6f7] px-1">RESEND_API_KEY</code> and{" "}
              <code className="rounded bg-[#f6f6f7] px-1">RESEND_FROM_EMAIL</code> in{" "}
              <code className="rounded bg-[#f6f6f7] px-1">.env</code>. Until then, order /
              shipping / invoice / refund / abandoned-cart emails are prepared but not delivered.
            </dd>
          </div>
        </dl>
      </AdminCard>

      <AdminCard title="Plugins">
        <ul className="divide-y divide-[#e1e3e5]">
          {rows.map((row) => {
            const current = byKey.get(`${row.type}:${row.provider}`);
            return (
              <li key={`${row.type}:${row.provider}`} className="flex items-start justify-between gap-4 py-3">
                <div>
                  <p className="font-medium">{row.label}</p>
                  <p className="text-sm text-[#6d7175]">{row.description}</p>
                </div>
                <IntegrationToggle
                  type={row.type}
                  provider={row.provider}
                  enabled={Boolean(current?.enabled)}
                />
              </li>
            );
          })}
        </ul>
      </AdminCard>
    </div>
  );
}
