import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CreateOrderForm } from "@/components/admin/CreateOrderForm";

export default async function CreateOrderPage() {
  await requireStaffOrRedirect();
  const variants = await prisma.productVariant.findMany({
    where: { product: { status: "ACTIVE" } },
    include: { product: true },
    orderBy: { sku: "asc" },
  });

  return (
    <div>
      <AdminPageHeader
        title="Create order"
        description="Manual offline / phone / showroom orders with optional invoice."
        breadcrumbs={[
          { href: "/admin/orders", label: "Orders" },
          { label: "Create order" },
        ]}
      />
      <CreateOrderForm
        variants={variants.map((v) => ({
          id: v.id,
          title: v.title,
          sku: v.sku,
          priceMinor: v.priceMinor,
          productTitle: v.product.title,
        }))}
      />
    </div>
  );
}
