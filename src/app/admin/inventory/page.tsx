import Link from "next/link";
import { requireStaffOrRedirect } from "@/lib/admin/guards";
import { prisma } from "@/lib/db";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { InventoryEditor } from "@/components/admin/InventoryEditor";

export default async function InventoryPage() {
  await requireStaffOrRedirect();
  const levels = await prisma.inventoryLevel.findMany({
    include: {
      location: true,
      variant: { include: { product: true } },
    },
    orderBy: { variant: { sku: "asc" } },
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader title="Inventory" description="Stock by variant and location." />
      <AdminCard>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-[#6d7175]">
              <tr>
                <th className="pb-2">Product</th>
                <th className="pb-2">SKU</th>
                <th className="pb-2">Location</th>
                <th className="pb-2">Available</th>
                <th className="pb-2">Committed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e1e3e5]">
              {levels.map((level) => (
                <tr key={level.id}>
                  <td className="py-3">
                    <Link
                      href={`/admin/products/${level.variant.productId}`}
                      className="text-[#08546C] hover:underline"
                    >
                      {level.variant.product.title}
                    </Link>
                    <p className="text-xs text-[#6d7175]">{level.variant.title}</p>
                  </td>
                  <td className="py-3">{level.variant.sku}</td>
                  <td className="py-3">{level.location.name}</td>
                  <td className="py-3">
                    <InventoryEditor levelId={level.id} available={level.available} />
                  </td>
                  <td className="py-3 tabular-nums">{level.committed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminCard>
    </div>
  );
}
