import { notFound } from "next/navigation";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { getProductById } from "@/lib/products/service";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { zarFromMinor } from "@/lib/admin/money";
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

  const variantDrafts = product.variants.map((variant) => ({
    id: variant.id,
    title: variant.title,
    sku: variant.sku,
    price: zarFromMinor(variant.priceMinor),
    inventoryAvailable: String(variant.inventory.reduce((sum, level) => sum + level.available, 0)),
    availableForSale: variant.availableForSale,
  }));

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
        variants={product.variants.map((variant) => ({ id: variant.id, title: variant.title }))}
        initialMedia={product.media.map((m) => ({
          id: m.id,
          url: m.url,
          alt: m.alt,
          position: m.position,
          variantId: m.variantId,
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
          variants: variantDrafts,
        }}
      />
    </div>
  );
}
