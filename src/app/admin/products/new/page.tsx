import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProductPage() {
  await requireStaffOrRedirect();
  return (
    <div>
      <AdminPageHeader
        title="Add product"
        breadcrumbs={[
          { href: "/admin/products", label: "Products" },
          { label: "Add product" },
        ]}
      />
      <ProductForm mode="create" />
    </div>
  );
}
