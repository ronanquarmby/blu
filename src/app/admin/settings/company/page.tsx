import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CompanySettingsForm } from "@/components/admin/CompanySettingsForm";

type CompanySettings = {
  legalName?: string;
  tradingName?: string;
  vatNumber?: string | null;
  address?: string | null;
  email?: string | null;
  phone?: string | null;
  invoicePrefix?: string;
  nextInvoiceSequence?: number;
  banking?: {
    bankName?: string | null;
    accountName?: string | null;
    accountNumber?: string | null;
    branchCode?: string | null;
    accountType?: string | null;
    swiftCode?: string | null;
  };
};

export default async function CompanySettingsPage() {
  await requireStaffOrRedirect();
  const row = await prisma.storeSetting.findUnique({ where: { key: "company" } });
  const company = (row?.value ?? {}) as CompanySettings;
  const banking = company.banking ?? {};

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Company & invoices"
        description="Entity and banking details used on invoices. Payment reference is always the invoice number."
        breadcrumbs={[
          { href: "/admin/settings", label: "Settings" },
          { label: "Company & invoices" },
        ]}
      />
      <AdminCard>
        <CompanySettingsForm
          initial={{
            legalName: company.legalName ?? "Blu",
            tradingName: company.tradingName ?? "Blu",
            vatNumber: company.vatNumber ?? "",
            address: company.address ?? "",
            email: company.email ?? "",
            phone: company.phone ?? "",
            invoicePrefix: company.invoicePrefix ?? "INV",
            nextInvoiceSequence: company.nextInvoiceSequence ?? 1,
            bankName: banking.bankName ?? "",
            accountName: banking.accountName ?? "",
            accountNumber: banking.accountNumber ?? "",
            branchCode: banking.branchCode ?? "",
            accountType: banking.accountType ?? "",
            swiftCode: banking.swiftCode ?? "",
          }}
        />
      </AdminCard>
    </div>
  );
}
