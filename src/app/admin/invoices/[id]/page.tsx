import Link from "next/link";
import { notFound } from "next/navigation";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { InvoiceDocument } from "@/components/admin/InvoiceDocument";
import { InvoiceToolbar } from "@/components/admin/InvoiceToolbar";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { getInvoiceDocument } from "@/lib/invoices/service";

export default async function AdminInvoiceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffOrRedirect();
  const { id } = await params;
  const doc = await getInvoiceDocument(id);
  if (!doc) notFound();

  const { invoice, company } = doc;

  return (
    <div className="space-y-5 print:space-y-0">
      <div className="print:hidden">
        <AdminPageHeader
          title={invoice.number}
          description={`Order #${invoice.order.number} · ${invoice.order.reference}`}
          breadcrumbs={[
            { href: "/admin/invoices", label: "Invoices" },
            { label: invoice.number },
          ]}
          actions={<InvoiceToolbar />}
        />
        <p className="mt-2 text-sm text-[#6d7175]">
          <Link href={`/admin/orders/${invoice.order.id}`} className="text-[#08546C] hover:underline">
            View related order
          </Link>
          {" · "}
          Use Download / Print PDF, then choose “Save as PDF” in the print dialog.
        </p>
      </div>

      <InvoiceDocument company={company} invoice={invoice} order={invoice.order} />
    </div>
  );
}
