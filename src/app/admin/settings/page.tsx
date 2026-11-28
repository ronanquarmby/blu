import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

const links = [
  {
    href: "/admin/settings/company",
    title: "Company & invoices",
    body: "Legal name, VAT and invoice numbering.",
  },
  {
    href: "/admin/settings/shipping",
    title: "Shipping",
    body: "Zones, manual rates and provider selection.",
  },
  {
    href: "/admin/settings/integrations",
    title: "Integrations",
    body: "Bob Go, payments and storage drivers.",
  },
];

export default async function SettingsPage() {
  await requireStaffOrRedirect();
  return (
    <div className="space-y-5">
      <AdminPageHeader title="Settings" description="Store configuration." />
      <div className="grid gap-3 md:grid-cols-3">
        {links.map((link) => (
          <Link key={link.href} href={link.href}>
            <AdminCard>
              <h2 className="font-semibold">{link.title}</h2>
              <p className="mt-1 text-sm text-[#6d7175]">{link.body}</p>
            </AdminCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
