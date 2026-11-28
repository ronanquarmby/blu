import { notFound } from "next/navigation";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { getProductById } from "@/lib/products/service";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductListActions } from "@/components/admin/ProductListActions";
import { ProductMediaManager } from "@/components/admin/ProductMediaManager";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaffOrRedirect();
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

  const variant = product.variants[0];
  const inventoryAvailable = variant?.inventory.reduce((s, i) => s + i.available, 0) ?? 0;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title={product.title}
        description={`Customer URL stays /products/${product.handle}`}
        breadcrumbs={[
          { href: "/admin/products", label: "Products" },
          { label: product.title },
        ]}
        actions={
          <ProductListActions
            productId={product.id}
            status={product.status}
            title={product.title}
          />
        }
      />
      <ProductMediaManager
        productId={product.id}
        initialMedia={product.media.map((m) => ({
          id: m.id,
          url: m.url,
          alt: m.alt,
          position: m.position,
        }))}
      />
      <ProductForm
        mode="edit"
        productId={product.id}
        initial={{
          title: product.title,
          handle: product.handle,
          status: product.status,
          description: product.description,
          shortDescription: product.shortDescription ?? "",
          category: product.category ?? "water-systems",
          family: product.family ?? "",
          seoTitle: product.seoTitle ?? "",
          seoDescription: product.seoDescription ?? "",
          variant: variant
            ? {
                id: variant.id,
                title: variant.title,
                sku: variant.sku,
                priceMinor: variant.priceMinor,
                availableForSale: variant.availableForSale,
                inventoryAvailable,
              }
            : undefined,
        }}
      />
    </div>
  );
}
